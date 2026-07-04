# Support Triage

AI-assisted customer support triage demo — built as a 45-minute interview prototype.

Prioritises incoming requests, routes them to the right owner, and explains every decision with scores, confidence, and copilot-style reasoning.

## Live demo (local)

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (e.g. `http://127.0.0.1:3456/`).

**Demo Mode** runs automatically on load:
1. VIP cancellation opens first (highest priority)
2. Pricing question auto-resolves after 2s
3. Double-charge escalation highlights with manager approval flag

## Features

- Priority-sorted request queue
- AI decision panel (score, confidence, action, owner, response, reasoning)
- Automated KB workflow (pricing FAQ)
- AI refusal + escalation (billing dispute)
- Scripted demo with toast notifications

## Stack

- React + TypeScript
- Vite
- Tailwind CSS v4
- Mock data only — no backend or API keys

## Project structure

```
src/
├── data/requests.ts      # 5 mock scenarios
├── lib/triage.ts         # Decision engine
├── lib/demo.ts           # Demo timing
└── components/           # UI
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |

## Scenarios

| Request | Priority | AI route |
|---------|----------|----------|
| VIP booking cancelled | 92 | Human draft |
| Charged twice (angry) | 88 | AI refuses → manager |
| Bad review threat | 85 | Senior agent draft |
| New customer, slot today | 78 | Draft for approval |
| Pricing question | 35 | Auto-resolved |

## License

MIT
