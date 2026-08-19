"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { diagnoseIssue } from "@/lib/diagnosis";
import { useStore } from "@/lib/store";

export default function NewTicketPage() {
  const router = useRouter();
  const { createTicket } = useStore();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const preview = title.trim() || description.trim() ? diagnoseIssue(title, description) : null;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    const ticket = createTicket({ title, description });
    router.push(`/tickets/${ticket.id}`);
  }

  return (
    <AppShell>
      <div className="grid-2">
        <div className="panel">
          <div className="kicker">New report</div>
          <h1 style={{ marginTop: 6 }}>What is going wrong?</h1>
          <form className="form" onSubmit={onSubmit}>
            <label>
              Title
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VPN drops every 10 minutes"
                required
              />
            </label>
            <label>
              Details
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="When it started, error messages, who else is affected…"
                required
              />
            </label>
            <button className="btn" type="submit">
              Submit &amp; diagnose
            </button>
          </form>
        </div>
        <aside className="ai">
          <div className="kicker">Live AI diagnosis</div>
          <h2>{preview ? preview.summary : "Start typing to diagnose"}</h2>
          {preview ? (
            <>
              <p className="muted" style={{ color: "rgba(247,243,234,0.75)" }}>
                {preview.likelyCause} · {preview.category} · ~
                {preview.estimatedMinutes} min
              </p>
              <div className="confidence">
                <span style={{ width: `${Math.round(preview.confidence * 100)}%` }} />
              </div>
              <ol>
                {preview.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </>
          ) : (
            <p>The engine matches symptoms to consulting runbooks used by support.</p>
          )}
        </aside>
      </div>
    </AppShell>
  );
}
