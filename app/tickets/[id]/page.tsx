"use client";

import { FormEvent, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { PriorityBadge, StatusBadge } from "@/components/StatusBadge";
import { useStore, userById } from "@/lib/store";
import type { Priority, TicketStatus } from "@/lib/types";

export default function TicketDetailPage() {
  const params = useParams<{ id: string | string[] }>();
  const { tickets, users, role, currentUser, updateTicket, addComment, rediagnose } =
    useStore();
  const ticketId = decodeURIComponent(
    Array.isArray(params.id) ? params.id[0] ?? "" : params.id ?? ""
  );

  const foundTicket = tickets.find((t) => t.id === ticketId);
  const [note, setNote] = useState("");

  const requester = useMemo(
    () => (foundTicket ? userById(users, foundTicket.requesterId) : null),
    [foundTicket, users]
  );
  const assignee = useMemo(
    () => (foundTicket ? userById(users, foundTicket.assigneeId) : null),
    [foundTicket, users]
  );
  const supportUsers = users.filter((u) => u.role === "support");

  if (!foundTicket) {
    return (
      <AppShell>
        <p>Ticket not found.</p>
      </AppShell>
    );
  }

  // Rebound after the guard: TS infers `Ticket` (not `Ticket | undefined`) here,
  // and that type carries into closures below, unlike the narrowing on `foundTicket`.
  const ticket = foundTicket;

  const d = ticket.diagnosis;
  const confidencePct = d
    ? Math.min(100, Math.max(0, Math.round(d.confidence * 100)))
    : 0;

  function onComment(e: FormEvent) {
    e.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) return;
    addComment(ticket.id, trimmed);
    setNote("");
  }

  return (
    <AppShell>
      <div className="toolbar">
        <div>
          <div className="kicker">{ticket.id}</div>
          <h1 style={{ margin: "6px 0 0" }}>{ticket.title}</h1>
          <p className="muted">
            {requester?.name} · {requester?.department} ·{" "}
            {new Date(ticket.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="badges">
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
          <span className="badge">{ticket.category}</span>
        </div>
      </div>

      <div className="grid-2">
        <div className="stack">
          <div className="panel">
            <h2>Report</h2>
            <p>{ticket.description}</p>
            <p className="muted">Owner: {assignee?.name ?? "Unassigned"}</p>
          </div>

          {role === "support" && (
            <div className="panel">
              <h2>Manage ticket</h2>
              <div className="form">
                <label>
                  Status
                  <select
                    className="field"
                    value={ticket.status}
                    onChange={(e) =>
                      updateTicket(ticket.id, { status: e.target.value as TicketStatus })
                    }
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In progress</option>
                    <option value="waiting">Waiting</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </label>
                <label>
                  Priority
                  <select
                    className="field"
                    value={ticket.priority}
                    onChange={(e) =>
                      updateTicket(ticket.id, { priority: e.target.value as Priority })
                    }
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </label>
                <label>
                  Assignee
                  <select
                    className="field"
                    value={ticket.assigneeId ?? ""}
                    onChange={(e) =>
                      updateTicket(ticket.id, { assigneeId: e.target.value || null })
                    }
                  >
                    <option value="">Unassigned</option>
                    {supportUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  className="btn secondary"
                  type="button"
                  onClick={() => updateTicket(ticket.id, { assigneeId: currentUser.id })}
                >
                  Assign to me
                </button>
              </div>
            </div>
          )}

          <div className="panel">
            <h2>Discussion</h2>
            <div className="comments">
              {(ticket.comments ?? []).length === 0 && <p className="muted">No comments yet.</p>}
              {(ticket.comments ?? []).map((c) => (
                <div className="comment" key={c.id}>
                  <strong>{userById(users, c.authorId)?.name}</strong>
                  <div className="muted">{new Date(c.createdAt).toLocaleString()}</div>
                  <p style={{ margin: "6px 0 0" }}>{c.body}</p>
                </div>
              ))}
            </div>
            <form className="form" onSubmit={onComment} style={{ marginTop: 16 }}>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add an update…"
              />
              <button className="btn ghost" type="submit" disabled={!note.trim()}>
                Post comment
              </button>
            </form>
          </div>
        </div>

        <aside className="ai">
          <div className="kicker">AI diagnosis</div>
          {d ? (
            <>
              <h2>{d.summary}</h2>
              <p>{d.likelyCause}</p>
              <div className="confidence">
                <span style={{ width: `${confidencePct}%` }} />
              </div>
              <p className="muted" style={{ color: "rgba(247,243,234,0.7)" }}>
                {confidencePct}% confidence · suggested {d.suggestedPriority} · ~
                {d.estimatedMinutes} min
              </p>
              <ol>
                {d.steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
              <button
                className="btn"
                type="button"
                style={{ marginTop: 16 }}
                onClick={() => rediagnose(ticket.id)}
              >
                Re-run diagnosis
              </button>
            </>
          ) : (
            <>
              <p>No diagnosis yet.</p>
              <button
                className="btn"
                type="button"
                style={{ marginTop: 16 }}
                onClick={() => rediagnose(ticket.id)}
              >
                Run diagnosis
              </button>
            </>
          )}
        </aside>
      </div>
    </AppShell>
  );
}