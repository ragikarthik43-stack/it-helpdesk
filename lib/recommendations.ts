import type { Ticket } from "./types";

export type Recommendation = {
  id: string;
  title: string;
  why: string;
  impact: string;
  effort: "Low" | "Medium" | "High";
};

export type Analytics = {
  open: number;
  inProgress: number;
  waiting: number;
  resolved: number;
  criticalOpen: number;
  avgConfidence: number;
  byCategory: { name: string; count: number }[];
  byPriority: { name: string; count: number }[];
  recommendations: Recommendation[];
};

export function computeAnalytics(tickets: Ticket[]): Analytics {
  const open = tickets.filter((t) => t.status === "open").length;
  const inProgress = tickets.filter((t) => t.status === "in_progress").length;
  const waiting = tickets.filter((t) => t.status === "waiting").length;
  const resolved = tickets.filter((t) => t.status === "resolved").length;
  const criticalOpen = tickets.filter(
    (t) => t.priority === "critical" && t.status !== "resolved"
  ).length;

  const diagnoses = tickets.map((t) => t.diagnosis).filter(Boolean);
  const avgConfidence =
    diagnoses.length === 0
      ? 0
      : diagnoses.reduce((s, d) => s + (d?.confidence ?? 0), 0) / diagnoses.length;

  const catMap = new Map<string, number>();
  const priMap = new Map<string, number>();
  for (const t of tickets) {
    catMap.set(t.category, (catMap.get(t.category) ?? 0) + 1);
    priMap.set(t.priority, (priMap.get(t.priority) ?? 0) + 1);
  }

  const byCategory = [...catMap.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
  const byPriority = ["critical", "high", "medium", "low"].map((name) => ({
    name,
    count: priMap.get(name) ?? 0,
  }));

  const recommendations: Recommendation[] = [];
  const network = tickets.filter((t) => t.category === "Network" && t.status !== "resolved");
  if (network.length >= 2) {
    recommendations.push({
      id: "rec-vpn",
      title: "Run a VPN / wireless capacity review",
      why: `${network.length} open network tickets suggest a shared infrastructure fault rather than isolated laptops.`,
      impact: "Cut repeat remote-access tickets and meeting downtime.",
      effort: "Medium",
    });
  }

  const access = tickets.filter((t) => t.category === "Access");
  if (access.length >= 1) {
    recommendations.push({
      id: "rec-mfa",
      title: "Offer self-service MFA recovery",
      why: "Identity lockouts are high-urgency and currently consume live support time.",
      impact: "Deflect L1 password/MFA tickets and improve close-period access.",
      effort: "Low",
    });
  }

  if (criticalOpen > 0) {
    recommendations.push({
      id: "rec-ir",
      title: "Stand up a same-day security triage slot",
      why: `${criticalOpen} critical ticket(s) are still open. Phishing and malware should not wait in the general queue.`,
      impact: "Faster containment and lower breach residual risk.",
      effort: "Low",
    });
  }

  const unassigned = tickets.filter((t) => !t.assigneeId && t.status !== "resolved");
  if (unassigned.length >= 2) {
    recommendations.push({
      id: "rec-staff",
      title: "Add a floating L1 during peak morning hours",
      why: `${unassigned.length} tickets have no owner. Morning intake is outpacing assignment.`,
      impact: "Shorter time-to-first-response and fewer SLA misses.",
      effort: "High",
    });
  }

  const printers = tickets.filter((t) => t.category === "Printer" && t.status !== "resolved");
  if (printers.length >= 1) {
    recommendations.push({
      id: "rec-print",
      title: "Move floor printers onto managed print with auto-alerts",
      why: "Hardware jam tickets are interrupting knowledge work and rarely need a specialist.",
      impact: "Route facilities work automatically and keep IT on higher-value issues.",
      effort: "Medium",
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      id: "rec-steady",
      title: "Keep the knowledge base current after each resolution",
      why: "Volume is currently balanced. Compounding diagnosis quality is the next leverage point.",
      impact: "Higher AI confidence and faster repeats.",
      effort: "Low",
    });
  }

  return {
    open,
    inProgress,
    waiting,
    resolved,
    criticalOpen,
    avgConfidence,
    byCategory,
    byPriority,
    recommendations,
  };
}
