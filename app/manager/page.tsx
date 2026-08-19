"use client";

import { AppShell } from "@/components/AppShell";
import { TicketList } from "@/components/TicketList";
import { computeAnalytics } from "@/lib/recommendations";
import { useStore } from "@/lib/store";

export default function ManagerPage() {
  const { tickets } = useStore();
  const a = computeAnalytics(tickets);
  const maxCat = Math.max(1, ...a.byCategory.map((c) => c.count));
  const maxPri = Math.max(1, ...a.byPriority.map((c) => c.count));

  return (
    <AppShell>
      <div className="kicker">Manager workspace</div>
      <h1 style={{ marginTop: 6 }}>Analytics &amp; recommendations</h1>
      <p className="muted">
        Snapshot of operational load plus consulting-style actions to reduce repeat
        incidents.
      </p>

      <div className="grid-3" style={{ margin: "20px 0" }}>
        <div className="stat">
          <div className="n">{a.open}</div>
          <div className="l">Open</div>
        </div>
        <div className="stat">
          <div className="n">{a.inProgress + a.waiting}</div>
          <div className="l">In flight</div>
        </div>
        <div className="stat">
          <div className="n">{Math.round(a.avgConfidence * 100)}%</div>
          <div className="l">Avg AI confidence</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <h2>Volume by category</h2>
          {a.byCategory.map((row) => (
            <div className="bar" key={row.name}>
              <span>{row.name}</span>
              <i>
                <b style={{ width: `${(row.count / maxCat) * 100}%` }} />
              </i>
              <span>{row.count}</span>
            </div>
          ))}
          <h2 style={{ marginTop: 24 }}>Priority mix</h2>
          {a.byPriority.map((row) => (
            <div className="bar" key={row.name}>
              <span style={{ textTransform: "capitalize" }}>{row.name}</span>
              <i>
                <b style={{ width: `${(row.count / maxPri) * 100}%`, background: "#16324f" }} />
              </i>
              <span>{row.count}</span>
            </div>
          ))}
        </div>
        <div className="stack">
          {a.recommendations.map((r) => (
            <article className="rec" key={r.id}>
              <div className="kicker">{r.effort} effort</div>
              <h3>{r.title}</h3>
              <p className="muted">{r.why}</p>
              <p>
                <strong>Impact:</strong> {r.impact}
              </p>
            </article>
          ))}
        </div>
      </div>

      <div className="panel" style={{ marginTop: 20 }}>
        <h2>All tickets</h2>
        <TicketList tickets={tickets} />
      </div>
    </AppShell>
  );
}
