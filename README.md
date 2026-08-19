# AI-Powered IT Consulting & Support Analytics Platform

Northline IT demo: employees report problems, a diagnostic engine classifies them, support staff manage tickets, and managers see analytics plus business recommendations.

## Try it immediately (no install)

Open `standalone.html` in a browser. All four workflows work there, with data stored in `localStorage`.

## Next.js app (when Node.js 20+ is installed)

```bash
cd Projects/it-helpdesk
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How to try it

Use the role switcher in the header:

1. **Employee** — open **Report a problem**, describe an issue (VPN, MFA, printer, phishing, etc.). Diagnosis updates as you type.
2. **Support staff** — open the queue, assign tickets, change status, comment.
3. **Manager** — review volume charts and recommended investments.

Demo data lives in the browser (`localStorage`). Use **Reset demo** in the header to restore seed tickets.

The platform is complete for a local demo: reporting, AI diagnosis, support operations, and manager recommendations.

## Notes

Diagnosis is a consulting-style rule engine (no paid API required). Tickets persist locally so the app works offline after install.
