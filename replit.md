# PharmaTrack

## Overview

Full-stack Italian pharmacy delivery management app. pnpm monorepo.

**Live**: https://pharmatrack.replit.app/

## Stack

- **Frontend**: React 19 + Vite + Tailwind CSS + Shadcn/UI (`artifacts/pharmatrack`)
- **Backend**: FastAPI + MongoDB Atlas (`artifacts/api-server`)
- **Monorepo**: pnpm workspaces, Node.js 24

## Portals

- `/` — Landing page (public)
- `/login` — Farmacia login
- `/deliveries`, `/customers`, `/drivers`, `/tracking`, `/settings`, `/archive` — Farmacia portal
- `/driver/login` — Fattorino login (dark theme, always)
- `/driver` — Fattorino dashboard
- `/driver/delivery/:id` — Dettaglio consegna fattorino
- `/driver/chat` — Chat fattorino
- `/console-federico` — Admin console (hidden)

## Delivery Status Flow

```
da_preparare → (segna pronta) → pronta → (assegna driver) → assigned → (avvia) → in_transit → delivered
```

- `da_preparare` — appena creata, no pagamento ancora
- `pronta` — pagamento aggiunto, pronta per spedizione
- `assigned` — fattorino assegnato
- `picked_up` — ritirata dal fattorino
- `in_transit` — in consegna
- `delivered` — consegnata
- `cancelled` — annullata

**Backward compat**: `pending` status esistente = `da_preparare` nell'UI

## Key Architecture Notes

- Driver portal pages force `dark` CSS class on root div — always renders in dark mode regardless of app theme
- Status badge CSS classes defined in `src/index.css` (`.status-*`)
- Backend validates driver assignment: `pending`, `da_preparare`, `pronta` → move to `assigned` when driver set
- Brevo SMTP: REST API detected by `SMTP_PASSWORD` starting with `xkeysib-`
- VAPID keys in env vars for push notifications
- Cookie: `secure=True`, `samesite="none"` for Replit HTTPS
- Google Maps key (`VITE_GOOGLE_MAPS_KEY`): only legacy Places API — new Places API (New) not enabled

## Test Credentials

- Farmacia: `test@farmaciaprova.it` / `Test1234!`
- Admin: `Admin@superadmin.it` / (from `ADMIN_PASSWORD` secret)

## Env Vars / Secrets

`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `DB_NAME`, `GOOGLE_CLIENT_ID`, `MONGO_URL`, `SESSION_SECRET`, `SMTP_FROM`, `SMTP_HOST`, `SMTP_PASSWORD`, `SMTP_USERNAME`, `VITE_GOOGLE_CLIENT_ID`, `VITE_GOOGLE_MAPS_KEY`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`
