"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { TicketList } from "@/components/TicketList";
import { useStore } from "@/lib/store";

export default function EmployeePage() {
  const { tickets, currentUser } = useStore();
  const mine = tickets.filter((t) => t.requesterId === currentUser.id);

  return (
    <AppShell>
      <div className="toolbar">
        <div>
          <div className="kicker">Employee workspace</div>
          <h1 style={{ margin: "6px 0 0" }}>My tickets</h1>
        </div>
        <Link className="btn" href="/employee/new">
          Report a problem
        </Link>
      </div>
      <TicketList tickets={mine} />
    </AppShell>
  );
}
