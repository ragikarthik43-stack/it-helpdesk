"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { diagnoseIssue } from "./diagnosis";
import { cloneTickets, SEED_TICKETS, USERS } from "./seed";
import type { Category, Comment, Priority, Role, Ticket, TicketStatus, User } from "./types";

const STORAGE_KEY = "northline-it-platform-v1";

type Persisted = {
  role: Role;
  userId: string;
  tickets: Ticket[];
};

type Store = {
  ready: boolean;
  role: Role;
  currentUser: User;
  users: User[];
  tickets: Ticket[];
  setRole: (role: Role) => void;
  createTicket: (input: { title: string; description: string }) => Ticket;
  updateTicket: (
    id: string,
    patch: Partial<Pick<Ticket, "status" | "priority" | "assigneeId" | "category">>
  ) => void;
  addComment: (ticketId: string, body: string) => void;
  rediagnose: (ticketId: string) => void;
  resetDemo: () => void;
};

const StoreContext = createContext<Store | null>(null);

function usersForRole(role: Role): User {
  return USERS.find((u) => u.role === role) ?? USERS[0];
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [role, setRoleState] = useState<Role>("employee");
  const [tickets, setTickets] = useState<Ticket[]>(() => cloneTickets(SEED_TICKETS));

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Persisted;
        if (parsed.role === "employee" || parsed.role === "support" || parsed.role === "manager") {
          setRoleState(parsed.role);
        }
        if (Array.isArray(parsed.tickets) && parsed.tickets.length > 0) {
          setTickets(
            cloneTickets(
              parsed.tickets.map((t) => ({
                ...t,
                comments: t.comments ?? [],
              }))
            )
          );
        }
      }
    } catch {
      /* keep seed */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const payload: Persisted = {
      role,
      userId: usersForRole(role).id,
      tickets,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [ready, role, tickets]);

  const currentUser = useMemo(() => usersForRole(role), [role]);

  const setRole = useCallback((next: Role) => setRoleState(next), []);

  const createTicket = useCallback(
    (input: { title: string; description: string }) => {
      const diagnosis = diagnoseIssue(input.title, input.description);
      const now = new Date().toISOString();
      const ticket: Ticket = {
        id: `TCK-${1000 + Math.floor(Math.random() * 9000)}`,
        title: input.title.trim(),
        description: input.description.trim(),
        category: diagnosis.category as Category,
        priority: diagnosis.suggestedPriority as Priority,
        status: "open",
        requesterId: currentUser.id,
        assigneeId: null,
        createdAt: now,
        updatedAt: now,
        diagnosis,
        comments: [],
      };
      setTickets((prev) => [ticket, ...prev]);
      return ticket;
    },
    [currentUser.id]
  );

  const updateTicket = useCallback(
    (id: string, patch: Partial<Pick<Ticket, "status" | "priority" | "assigneeId" | "category">>) => {
      setTickets((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t
        )
      );
    },
    []
  );

  const addComment = useCallback(
    (ticketId: string, body: string) => {
      const comment: Comment = {
        id: `c-${Date.now()}`,
        authorId: currentUser.id,
        body: body.trim(),
        createdAt: new Date().toISOString(),
      };
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? { ...t, comments: [...(t.comments ?? []), comment], updatedAt: comment.createdAt }
            : t
        )
      );
    },
    [currentUser.id]
  );

  const resetDemo = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setTickets(cloneTickets(SEED_TICKETS));
    setRoleState("employee");
  }, []);

  const rediagnose = useCallback((ticketId: string) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        const diagnosis = diagnoseIssue(t.title, t.description);
        return {
          ...t,
          diagnosis,
          category: diagnosis.category,
          priority: t.status === "open" ? diagnosis.suggestedPriority : t.priority,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  }, []);

  const value = useMemo<Store>(
    () => ({
      ready,
      role,
      currentUser,
      users: USERS,
      tickets,
      setRole,
      createTicket,
      updateTicket,
      addComment,
      rediagnose,
      resetDemo,
    }),
    [
      ready,
      role,
      currentUser,
      tickets,
      setRole,
      createTicket,
      updateTicket,
      addComment,
      rediagnose,
      resetDemo,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export function userById(users: User[], id: string | null) {
  if (!id) return null;
  return users.find((u) => u.id === id) ?? null;
}

export const STATUS_LABEL: Record<TicketStatus, string> = {
  open: "Open",
  in_progress: "In progress",
  waiting: "Waiting",
  resolved: "Resolved",
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};
