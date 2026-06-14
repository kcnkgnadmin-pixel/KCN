# KCN Cable Manager

KCN Cable Manager is a mobile-first web app for managing cable TV and internet customers, plans, monthly collections, payment history, and set-top box repair replacements.

## What is included

- Admin and collection account modes.
- Active customer list with name, phone, address, STB number, card number, alternate STB/card number, current plan, internet plan, pending amount, and validity.
- Add customer workflow.
- TV, internet, and combo plans.
- Channels with per-channel rates.
- Channel groups with automatic total or manual override discount price.
- Monthly collection screen with `Paid`, `Pending`, and `All` filters.
- UPI and cash payment recording with date/time and collector.
- Customer payment history.
- Repair-loaner set-top box tracking.
- Responsive PWA-ready UI for mobile use.

## Demo login

The app includes demo admin and collector accounts.

- Admin: `admin@kcn.local / admin123`
- Collector: `collector@kcn.local / collect123`

The login screen has one-tap demo entry for both roles.

## Run locally for development

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

The development server keeps shared data in `data/app-data.json`, so desktop and mobile browsers on the same network can see the same records.

## Production app with UI, API, and database

```bash
npm run build
npm start
```

Open [http://localhost:5173](http://localhost:5173).

The production server:

- Serves the React UI from `dist/`.
- Provides `GET /api/data` and `POST /api/data`.
- Uses PostgreSQL when `DATABASE_URL` is set.
- Falls back to `data/app-data.json` when `DATABASE_URL` is not set.

## Deploy online

Deploy to a Node hosting provider such as Render, Railway, Fly.io, or a VPS.

- Build command: `npm run build`
- Start command: `npm start`
- Environment variable: `DATABASE_URL`
- Optional environment variable: `PORT`

Use a hosted PostgreSQL database from Supabase, Neon, Railway, Render, or your hosting provider. The API creates its storage table automatically on first start.

For a Supabase database:

1. Create a Supabase project.
2. Open Project Settings -> Database.
3. Copy the connection string.
4. Add it to your hosting provider as `DATABASE_URL`.
5. Deploy with the build and start commands above.

## Suggested next production upgrades

- Password login with enforced admin/collector roles.
- Row-level security policies for collectors so they can record collections but cannot change plans.
- Customer SMS/WhatsApp reminders for pending amount and plan expiry.
- Export monthly collection reports to CSV/PDF.
- Import existing customers from Excel.
- Daily backup and audit log for payment changes.
