---
name: PharmaTrack GitHub repo vs Replit
description: Which repo to edit and what to never touch
---

## Rule
All user-facing fixes go to `https://github.com/federicomellino-a11y/PharmaTrack-Main.git`.
- `frontend/` — Vite/React, uses `yarn` (not pnpm/npm)
- `backend/` — FastAPI + Motor MongoDB

**Never modify** `artifacts/api-server/server.py` (Replit copy — separate app).

**Why:** The live production app is on Vercel (frontend) + Render (backend) deployed from the GitHub repo. The Replit artifact is a separate instance used only for local testing.

**Brevo SMTP:** detected by `SMTP_PASSWORD` starting with `xkeysib-` → uses REST API instead of SMTP.
**CORS:** controlled by `CORS_ORIGINS` env var on Render. Wildcard = dev mode (no credentials). Explicit origin = production mode (with credentials).
**Rate limiting:** slowapi, graceful fallback if not installed.
**Sentry:** optional, activated only if `SENTRY_DSN` env var is set on Render.
