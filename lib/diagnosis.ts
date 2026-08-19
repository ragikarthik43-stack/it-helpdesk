import type { Category, Diagnosis, Priority } from "./types";

type Rule = {
  keywords: string[];
  category: Category;
  priority: Priority;
  summary: string;
  likelyCause: string;
  steps: string[];
  estimatedMinutes: number;
  confidence: number;
};

const RULES: Rule[] = [
  {
    keywords: ["vpn", "tunnel", "remote access", "can't connect from home"],
    category: "Network",
    priority: "high",
    summary: "VPN client or gateway failure is blocking remote access.",
    likelyCause: "Stale VPN profile, expired certificate, or overloaded concentrator.",
    steps: [
      "Confirm the employee is on an approved VPN profile (IKEv2).",
      "Reset the client, then reconnect with fresh MFA.",
      "If handshake fails, check concentrator capacity and certificate expiry.",
      "Offer split-tunnel workaround for critical apps while investigating.",
    ],
    estimatedMinutes: 35,
    confidence: 0.86,
  },
  {
    keywords: ["wifi", "wi-fi", "wireless", "internet down", "no network", "offline"],
    category: "Network",
    priority: "high",
    summary: "Local network connectivity issue, likely DHCP or access-point related.",
    likelyCause: "AP congestion, wrong VLAN, or a failed DHCP lease.",
    steps: [
      "Ask the user to forget the SSID and reconnect.",
      "Check whether wired access works on the same desk.",
      "Inspect nearby AP health and channel utilization.",
      "Renew DHCP and verify the correct corporate VLAN.",
    ],
    estimatedMinutes: 25,
    confidence: 0.8,
  },
  {
    keywords: ["password", "locked out", "mfa", "2fa", "can't log in", "login", "sso", "okta", "azure ad"],
    category: "Access",
    priority: "high",
    summary: "Identity / MFA lockout preventing application access.",
    likelyCause: "Too many failed sign-ins or a stale MFA device enrollment.",
    steps: [
      "Verify identity with HR photo ID or manager callback.",
      "Unlock the directory account and reset MFA tokens.",
      "Walk the user through re-enrollment on their primary device.",
      "Check for impossible-travel alerts before closing.",
    ],
    estimatedMinutes: 20,
    confidence: 0.9,
  },
  {
    keywords: ["outlook", "email", "mailbox", "exchange", "not receiving", "bounce"],
    category: "Email",
    priority: "medium",
    summary: "Mailbox delivery or Outlook profile problem.",
    likelyCause: "Corrupt Outlook profile, quota exceeded, or transport rule.",
    steps: [
      "Check mailbox quota and recent transport traces.",
      "Repair or recreate the Outlook profile.",
      "Confirm Autodiscover and MFA session health.",
      "If spam-related, review quarantine rather than recreating mail.",
    ],
    estimatedMinutes: 30,
    confidence: 0.78,
  },
  {
    keywords: ["printer", "print", "toner", "paper jam", "spooler"],
    category: "Printer",
    priority: "low",
    summary: "Print queue or device hardware issue.",
    likelyCause: "Stuck spooler job, wrong driver, or device offline.",
    steps: [
      "Clear the local and server print queues.",
      "Restart the Print Spooler service.",
      "Reinstall the universal print driver if jobs still fail.",
      "Dispatch facilities if the device reports a hardware jam.",
    ],
    estimatedMinutes: 18,
    confidence: 0.84,
  },
  {
    keywords: ["laptop", "slow", "overheat", "battery", "blue screen", "bsod", "crash", "won't boot"],
    category: "Hardware",
    priority: "medium",
    summary: "Endpoint performance or hardware fault.",
    likelyCause: "Disk pressure, thermal throttling, or failing SSD.",
    steps: [
      "Collect reliability history and recent crash dumps.",
      "Check disk health and free space (target >15%).",
      "Update chipset/firmware, then run a memory test if crashes persist.",
      "Swap to a loaner if SMART reports reallocated sectors.",
    ],
    estimatedMinutes: 45,
    confidence: 0.74,
  },
  {
    keywords: ["teams", "zoom", "slack", "install", "license", "software", "update failed", "app crash"],
    category: "Software",
    priority: "medium",
    summary: "Application install, license, or crash issue.",
    likelyCause: "Intune assignment missing, license pool exhausted, or corrupted cache.",
    steps: [
      "Confirm the app is assigned to the user's group in MDM.",
      "Check license availability in the vendor admin center.",
      "Repair the install, then clear the app cache.",
      "Escalate to the app owner if the crash dump is reproducible.",
    ],
    estimatedMinutes: 28,
    confidence: 0.76,
  },
  {
    keywords: ["phish", "phishing", "malware", "ransomware", "suspicious", "virus", "clicked a link"],
    category: "Security",
    priority: "critical",
    summary: "Potential security incident that needs containment first.",
    likelyCause: "User interaction with a malicious message or payload.",
    steps: [
      "Isolate the endpoint from the network immediately.",
      "Reset credentials and revoke active sessions.",
      "Collect the message headers / file hash for IR.",
      "Do not mark resolved until security confirms no lateral movement.",
    ],
    estimatedMinutes: 60,
    confidence: 0.92,
  },
];

const FALLBACK: Diagnosis = {
  summary: "General IT disruption — needs a structured intake before deep troubleshooting.",
  likelyCause: "Insufficient signal in the report; treat as a standard L1 investigation.",
  category: "Software",
  suggestedPriority: "medium",
  confidence: 0.42,
  steps: [
    "Reproduce the issue with the employee on a screenshare.",
    "Capture exact error text, time, and affected asset tag.",
    "Search the knowledge base for similar tickets this week.",
    "Escalate to L2 if no progress after 30 minutes.",
  ],
  estimatedMinutes: 40,
};

export function diagnoseIssue(title: string, description: string): Diagnosis {
  const text = `${title} ${description}`.toLowerCase();
  let best: { rule: Rule; hits: number } | null = null;

  for (const rule of RULES) {
    const hits = rule.keywords.filter((k) => text.includes(k)).length;
    if (hits === 0) continue;
    if (!best || hits > best.hits) best = { rule, hits };
  }

  if (!best) return FALLBACK;

  const { rule, hits } = best;
  const confidence = Math.min(0.97, rule.confidence + hits * 0.03);

  return {
    summary: rule.summary,
    likelyCause: rule.likelyCause,
    category: rule.category,
    suggestedPriority: rule.priority,
    confidence,
    steps: rule.steps,
    estimatedMinutes: rule.estimatedMinutes,
  };
}
