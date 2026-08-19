"use client";

import Link from "next/link";
import type { Ticket } from "@/lib/types";
import { PriorityBadge, StatusBadge } from "./StatusBadge";

export function TicketList({ tickets }: { tickets: Ticket[] }) {
  if (tickets.length === 0) {
    return <p className="muted">No tickets in this view.</p>;
  }

  return (
    <div>
      {tickets.map((t) => (
        <Link key={t.id} href={`/tickets/${t.id}`} className="ticket">
          <div className="ticket-row">
            <strong>{t.title}</strong>
            <span className="muted">{t.id}</span>
          </div>
          <p className="muted" style={{ margin: 0 }}>
            {t.description.slice(0, 140)}
            {t.description.length > 140 ? "…" : ""}
          </p>
          <div className="badges">
            <StatusBadge status={t.status} />
            <PriorityBadge priority={t.priority} />
            <span className="badge">{t.category}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
