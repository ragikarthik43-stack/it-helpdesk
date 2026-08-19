"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { useStore } from "@/lib/store";

export default function HomePage() {
  const { tickets, setRole } = useStore();
  const open = tickets.filter((t) => t.status !== "resolved").length;

  return (
    <AppShell>
      <section className="hero">
        <div className="hero-copy">
          <div className="kicker">Northline consulting</div>
          <h1>AI-Powered IT Consulting &amp; Support Analytics Platform</h1>
          <p>
            Employees report problems in plain language. The diagnostic engine
            classifies likely cause, priority, and next steps. Support owns the
            queue. Managers see volume, risk, and recommended investments.
          </p>
          <p className="muted" style={{ color: "rgba(247,243,234,0.7)" }}>
            {open} active tickets in the demo workspace · switch roles from the header
          </p>
        </div>
        <div className="roles">
          <Link href="/employee" className="role-card" onClick={() => setRole("employee")}>
            <div className="kicker">Employees</div>
            <h3>Report an IT problem</h3>
            <p>Open a ticket, attach context, and receive an instant AI diagnosis.</p>
          </Link>
          <Link href="/support" className="role-card" onClick={() => setRole("support")}>
            <div className="kicker">Support staff</div>
            <h3>Manage the queue</h3>
            <p>Assign owners, update status, and follow recommended runbooks.</p>
          </Link>
          <Link href="/manager" className="role-card" onClick={() => setRole("manager")}>
            <div className="kicker">Managers</div>
            <h3>Analytics &amp; recommendations</h3>
            <p>See where time is going and which investments would reduce repeat work.</p>
          </Link>
        </div>
      </section>
    </AppShell>
  );
}
