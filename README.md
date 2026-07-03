# Finlo 💰 — AI-Assisted Investment Planning (v2)

A restructured, premium personal finance + investment planning dashboard. This is a rebuild of the original single-file dashboard into a modular architecture that can grow into the full AI wealth-management platform described in the product brief — without another rewrite.

## What changed from v1

**Foundation (done in this rebuild)**
- Split the single 600-line `App.jsx` into a real component tree (`components/track`, `components/plan`, `components/invest`, `components/ui`, `components/layout`).
- Replaced inline `style={{...}}` objects with a CSS custom-property token system (`src/styles/tokens.css`) — enables the new light/dark mode and makes future theming a CSS change, not a JS rewrite.
- Added a `lib/storage.js` repository layer — all persistence goes through `loadState()`/`persistState()`. Today it's `localStorage`; swapping in a real backend later means rewriting this one file, not the app.
- Added `lib/FinloContext.jsx` so screens read/write shared state via `useFinlo()` instead of prop-drilling.
- Fixed a real bug: the fonts referenced in styles (`Playfair Display`, `Sora`) were never actually loaded — `index.html` now includes the Google Fonts `<link>`.
- Accessibility floor: real `<label>`/`htmlFor` pairing on every input, `Escape`-to-close + focus-on-open modals, visible keyboard focus, non-color status indicators on alerts.
- 3-layer navigation — **Track / Plan / Invest** — replacing the old flat 6-tab sidebar, matching the information architecture in the product brief.

**New features (Plan + Invest layers, from the product brief)**
- Risk Profile step added to onboarding (appetite / experience / preference), editable later under Plan → Risk Profile.
- Expanded goal types to the full list from the brief (Retirement, House, Emergency Fund, Education, Car, Vacation, Wealth Creation, Passive Income, Tax Saving, Wedding, Custom).
- **Retirement Planner** — corpus needed, monthly SIP required, expected retirement income.
- **Emergency Fund Planner** — recommended corpus, funding progress, time-to-complete.
- **SIP Calculator**, **Lump Sum Calculator**, **Goal Achievement Calculator** — all client-side, all deterministic math (`lib/calculations.js`).
- Rule-based **AI Insights** card on Home (`lib/insights.js`) — savings-rate, budget-overage, and risk/goal-mismatch checks today.

## What's intentionally NOT done yet, and why

This sandbox can't provision the things these need, so rather than fake them, they're scaffolded and documented instead of built:

| Feature from the brief | Status | Why |
|---|---|---|
| Live market data (AMFI, NSE, Alpha Vantage, Gold API, etc.) | Not connected | Requires a backend to hold API keys and cache responses — see `docs/BLUEPRINT.md` §5. Shipping a key in this static frontend would leak it publicly. |
| Real Claude-powered AI Assistant / recommendation explanations | Rule-based fallback only (`lib/insights.js`) | Same reason — an LLM API key cannot live in a static bundle. The fallback returns the exact same `{level, text, source}` shape a real `/api/insights` endpoint should, so swapping it in later is a one-file change. |
| Auth, multi-device sync, real database | Still `localStorage` | No backend/DB is provisioned in this environment. Schema is designed in `docs/BLUEPRINT.md` §7 (Prisma/Postgres), ready to implement. |
| Portfolio holdings / live comparison tool | Not built | Depends on live market data above. |

**Next real step**: stand up the Phase 0 backend (Node/Express or FastAPI + Postgres + auth provider) described in `docs/BLUEPRINT.md`, point `lib/storage.js` at it, then Phase 2 (live data) and the real AI Assistant become straightforward additions on top of this structure.

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)

### Run locally
```bash
npm install
npm run dev
```
Then open http://localhost:5173

### Build for production
```bash
npm run build
```

## Deploy to GitHub Pages (as configured)
```bash
npm run deploy
```

## Deploy to Vercel / Netlify (free)
Same as before — push to GitHub, import into Vercel, or drag `dist/` to Netlify Drop. Note: once a real backend is added (Phase 0), the frontend and backend will need separate hosting, since GitHub Pages / Netlify Drop only serve static files.
