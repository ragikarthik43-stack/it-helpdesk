"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { TicketList } from "@/components/TicketList";
import { useStore } from "@/lib/store";
import type { TicketStatus } from "@/lib/types";

export default function SupportPage() {
  const { tickets } = useStore();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<TicketStatus | "active">("active");

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return tickets.filter((t) => {
      const statusOk = status === "active" ? t.status !== "resolved" : t.status === status;
      const textOk =
        !needle ||
        t.title.toLowerCase().includes(needle) ||
        t.id.toLowerCase().includes(needle) ||
        t.category.toLowerCase().includes(needle);
      return statusOk && textOk;
    });
  }, [tickets, q, status]);

  const queue = tickets.filter((t) => t.status !== "resolved");
  const unassigned = queue.filter((t) => !t.assigneeId);

  return (
    <AppShell>
      <div className="toolbar">
        <div>
          <div className="kicker">Support workspace</div>
          <h1 style={{ margin: "6px 0 0" }}>Ticket queue</h1>
        </div>
        <span className="muted">{unassigned.length} unassigned</span>
      </div>
      <div className="grid-3" style={{ marginBottom: 20 }}>
        <div className="stat">
          <div className="n">{queue.length}</div>
          <div className="l">Active tickets</div>
        </div>
        <div className="stat">
          <div className="n">{unassigned.length}</div>
          <div className="l">Need an owner</div>
        </div>
        <div className="stat">
          <div className="n">{tickets.filter((t) => t.priority === "critical" && t.status !== "resolved").length}</div>
          <div className="l">Open critical</div>
        </div>
      </div>
      <div className="toolbar">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search title, ID, or category"
          style={{ minWidth: 240 }}
        />
        <select className="field" value={status} onChange={(e) => setStatus(e.target.value as TicketStatus | "active")}>
          <option value="active">Active</option>
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="waiting">Waiting</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>
      <TicketList tickets={filtered} />
    </AppShell>
  );
}
