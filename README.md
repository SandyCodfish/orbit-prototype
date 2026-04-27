# Orbit — Interactive Prototype

Phone-friendly Vercel deploy of the Orbit social-proximity app prototype.

The bundle is the unmodified handoff from claude.ai/design (Babel-in-browser SPA, no build step) plus a small phone-mode CSS override that hides the design chrome on viewports narrower than 480px.

## Run locally

```bash
python3 -m http.server 8000
open http://localhost:8000
```

Or just `open index.html` (most JSX imports work via `file://`; the network tab will show CDN loads for React + Babel).

## What's in here

- `index.html` — entry (renamed from `Orbit - Prototype.html`)
- `src/` — JSX modules: `theme`, `orbit-store`, `chrome`, `screens`, `discover`, `you` + `styles.css`
- `tweaks-panel.jsx` — design-tool tweaks UI (hidden on phones)
- `Orbit - Standalone.html` — fully inlined alt build (3 MB, useful as a backup)

## Phone navigation

The 4 main tabs (Orbit / Discover / Messages / You) are reached via the bottom nav inside the app. The 6 sub-flows (Nudge / Task / Compose / Thread / Match / Feedback) are reached through interactions inside those screens (e.g., tap a quest → Task).
