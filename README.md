# ENVISION EXIM PVT. LTD. - Enquiry Tender Hub

Full-stack Tender Enquiry Management System built for **Envision Exim Pvt. Ltd.** (*"GLOBAL, LOCAL, TOTAL."*).

## Key Features

- **Executive Analytics Dashboard:** Live KPI breakdown for Total, Pending, Responded, and Follow-up Required enquiries alongside pipeline conversion targets.
- **Automatic Unique Enquiry IDs:** Sequential `EE-YYYY-XXXX` identifiers generated atomically on creation.
- **State-Wise Management & Multiple State Selection:** Relational SQL state mapping supporting multi-state tender assignment and multi-state filtering.
- **Employee-Wise Tracking:** Per-executive workload metrics, pipeline value attribution, and 1-click enquiry drilldowns.
- **Smart Search & Filters:** Instant search across Enquiry IDs, clients, states, routes, and handlers (`Ctrl+K`), combined with status, service mode, and sorting controls.
- **Automatic Cloud Save:** Auto-saved form drafts and instant inline status updates synced to the database.
- **Ram Sir Notifications:** Automated MD escalation feed for urgent/follow-up enquiries plus 1-click WhatsApp summary copy.
- **Multi-Sheet Excel Reports:** Client-side `.xlsx` export with Tender Enquiries, State-Wise Summary, and Employee Performance sheets.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons, SheetJS (`xlsx`)
- **Backend:** Node.js, Express.js
- **Database:** SQLite (`node:sqlite`) for zero-setup local execution, with a ready PostgreSQL/Supabase schema (`server/supabase-schema.sql`)

## Project Structure

```text
envision-exim-tender-hub/
├── client/                  # React + Vite frontend
├── server/
│   ├── src/
│   │   ├── db.js            # SQLite schema & auto Enquiry ID generator
│   │   ├── seed.js          # Initial logistics seed data
│   │   └── routes/          # Tenders, Dashboard, Employees, Notifications APIs
│   └── supabase-schema.sql  # PostgreSQL / Supabase migration script
└── .github/workflows/       # GitHub Pages deployment workflow
```

## Local Setup

1. Install dependencies:
   ```bash
   npm --prefix server install
   npm --prefix client install
   ```

2. Configure environment (optional):
   - Copy `server/.env.example` to `server/.env`
   - Copy `client/.env.example` to `client/.env`

3. Run backend and frontend in separate terminals:
   ```bash
   npm run server
   npm run client
   ```

   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api/health`

## Hosting

- **GitHub Pages (Frontend):** Included `.github/workflows/deploy-pages.yml` builds with `npm --prefix client run build:pages` and deploys automatically on push to `main` (enable **Settings > Pages > Source: GitHub Actions**). When no remote `VITE_API_URL` backend is reachable, the frontend persists changes locally so the live demo stays interactive.
- **Backend / Supabase:** Deploy `server/` on Render or Railway and set `VITE_API_URL` in repository variables/secrets, or execute `server/supabase-schema.sql` directly inside a Supabase PostgreSQL project.
