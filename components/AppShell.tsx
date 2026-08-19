"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";
import type { Role } from "@/lib/types";

const LINKS: { href: string; label: string; roles: Role[] }[] = [
  { href: "/", label: "Overview", roles: ["employee", "support", "manager"] },
  { href: "/employee", label: "My tickets", roles: ["employee"] },
  { href: "/employee/new", label: "Report a problem", roles: ["employee"] },
  { href: "/support", label: "Support queue", roles: ["support"] },
  { href: "/manager", label: "Analytics", roles: ["manager"] },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { role, setRole, currentUser, ready, resetDemo } = useStore();

  if (!ready) {
    return (
      <div className="page">
        <p className="muted">Loading workspace…</p>
      </div>
    );
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <strong>Northline IT</strong>
          <span>AI-Powered IT Consulting &amp; Support Analytics</span>
        </div>
        <nav className="nav">
          {LINKS.filter((l) => l.roles.includes(role)).map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={pathname === l.href ? "active" : ""}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="who">
          <span className="muted" style={{ color: "#d9d2c5" }}>
            {currentUser.name}
          </span>
          <select
            value={role}
            onChange={(e) => {
              const next = e.target.value as Role;
              setRole(next);
              if (next === "employee") router.push("/employee");
              if (next === "support") router.push("/support");
              if (next === "manager") router.push("/manager");
            }}
            aria-label="Switch role"
          >
            <option value="employee">Employee</option>
            <option value="support">Support staff</option>
            <option value="manager">Manager</option>
          </select>
          <button
            className="btn ghost"
            type="button"
            style={{ color: "#f7f3ea", borderColor: "rgba(255,255,255,0.25)" }}
            onClick={() => {
              resetDemo();
              router.push("/");
            }}
          >
            Reset demo
          </button>
        </div>
      </header>
      <main className="page">{children}</main>
    </div>
  );
}
