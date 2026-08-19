import { diagnoseIssue } from "./diagnosis";
import type { Ticket, User } from "./types";

export function cloneTickets(tickets: Ticket[]): Ticket[] {
  return tickets.map((t) => ({
    ...t,
    comments: (t.comments ?? []).map((c) => ({ ...c })),
    diagnosis: t.diagnosis ? { ...t.diagnosis, steps: [...t.diagnosis.steps] } : null,
  }));
}

export const USERS: User[] = [
  { id: "u-emp-1", name: "Priya Shah", email: "priya.shah@northline.example", role: "employee", department: "Finance" },
  { id: "u-emp-2", name: "Marcus Lee", email: "marcus.lee@northline.example", role: "employee", department: "Sales" },
  { id: "u-emp-3", name: "Elena Rossi", email: "elena.rossi@northline.example", role: "employee", department: "Operations" },
  { id: "u-sup-1", name: "Jordan Hale", email: "jordan.hale@northline.example", role: "support", department: "IT Support" },
  { id: "u-sup-2", name: "Samira Khan", email: "samira.khan@northline.example", role: "support", department: "IT Support" },
  { id: "u-mgr-1", name: "Alex Rivera", email: "alex.rivera@northline.example", role: "manager", department: "IT Leadership" },
];

function t(
  partial: Omit<Ticket, "diagnosis" | "comments" | "updatedAt"> & { comments?: Ticket["comments"] }
): Ticket {
  const diagnosis = diagnoseIssue(partial.title, partial.description);
  return {
    ...partial,
    updatedAt: partial.createdAt,
    comments: partial.comments ?? [],
    diagnosis,
  };
}

export const SEED_TICKETS: Ticket[] = [
  t({
    id: "TCK-1042",
    title: "VPN drops every 10 minutes from home office",
    description: "Can't stay on the corporate VPN. Tunnel dies and Outlook goes offline. Started after the laptop refresh.",
    category: "Network",
    priority: "high",
    status: "open",
    requesterId: "u-emp-1",
    assigneeId: null,
    createdAt: "2026-08-19T08:12:00.000Z",
  }),
  t({
    id: "TCK-1038",
    title: "Locked out of SSO after MFA prompt loop",
    description: "Azure AD sign-in keeps asking for MFA then says too many attempts. Need access to the close calendar.",
    category: "Access",
    priority: "high",
    status: "in_progress",
    requesterId: "u-emp-2",
    assigneeId: "u-sup-1",
    createdAt: "2026-08-18T15:40:00.000Z",
    comments: [
      {
        id: "c-1",
        authorId: "u-sup-1",
        body: "Identity verified. Resetting MFA methods and unlocking the account.",
        createdAt: "2026-08-18T16:05:00.000Z",
      },
    ],
  }),
  t({
    id: "TCK-1031",
    title: "Outlook not receiving customer mail",
    description: "Mailbox looks fine but inbound messages from clients bounce. Quota looks OK.",
    category: "Email",
    priority: "medium",
    status: "waiting",
    requesterId: "u-emp-3",
    assigneeId: "u-sup-2",
    createdAt: "2026-08-17T11:20:00.000Z",
  }),
  t({
    id: "TCK-1024",
    title: "Floor 4 printer jams on every duplex job",
    description: "Marketing print queue. Paper jam on duplex; toner was replaced yesterday.",
    category: "Printer",
    priority: "low",
    status: "open",
    requesterId: "u-emp-2",
    assigneeId: null,
    createdAt: "2026-08-16T09:05:00.000Z",
  }),
  t({
    id: "TCK-1019",
    title: "Laptop overheats and becomes unusably slow",
    description: "Fans scream after 20 minutes. Excel models freeze. Possible hardware issue.",
    category: "Hardware",
    priority: "medium",
    status: "in_progress",
    requesterId: "u-emp-1",
    assigneeId: "u-sup-2",
    createdAt: "2026-08-15T13:50:00.000Z",
  }),
  t({
    id: "TCK-1012",
    title: "Clicked a suspicious invoice link in email",
    description: "Looked like a vendor invoice. Browser opened a login page that felt off. Need security to check.",
    category: "Security",
    priority: "critical",
    status: "in_progress",
    requesterId: "u-emp-3",
    assigneeId: "u-sup-1",
    createdAt: "2026-08-19T06:30:00.000Z",
  }),
  t({
    id: "TCK-1007",
    title: "Teams install failed via Company Portal",
    description: "Intune shows failed. License should be valid. App crashes on launch when sideloaded.",
    category: "Software",
    priority: "medium",
    status: "resolved",
    requesterId: "u-emp-2",
    assigneeId: "u-sup-2",
    createdAt: "2026-08-12T10:00:00.000Z",
  }),
  t({
    id: "TCK-1001",
    title: "Wi-Fi drops in the east wing conference rooms",
    description: "Wireless network drops during hybrid meetings. Happens to multiple people.",
    category: "Network",
    priority: "high",
    status: "resolved",
    requesterId: "u-emp-3",
    assigneeId: "u-sup-1",
    createdAt: "2026-08-08T14:15:00.000Z",
  }),
];
