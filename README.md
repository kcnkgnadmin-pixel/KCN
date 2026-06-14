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

The app currently runs in local demo mode using browser storage.

- Admin: `admin@kcn.local / admin123`
- Collector: `collector@kcn.local / collect123`

The login screen has one-tap demo entry for both roles.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

The static production files are generated in `dist/`.

## Deploy online

For the current static build, deploy to Vercel, Netlify, Cloudflare Pages, or any static host:

- Build command: `npm run build`
- Output directory: `dist`

For real business use, connect the app to a hosted database before entering live customer data. The recommended path is Supabase:

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL editor.
3. Add environment variables in your hosting provider:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Replace the local `src/store.ts` persistence with Supabase reads/writes. The schema already matches the app's customer, plan, channel, group, staff, payment, and set-top box model.

## Suggested next production upgrades

- Supabase authentication with enforced admin/collector roles.
- Row-level security policies for collectors so they can record collections but cannot change plans.
- Customer SMS/WhatsApp reminders for pending amount and plan expiry.
- Export monthly collection reports to CSV/PDF.
- Import existing customers from Excel.
- Daily backup and audit log for payment changes.
