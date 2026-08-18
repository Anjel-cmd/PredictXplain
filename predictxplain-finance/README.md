# PredictXplain: Finance

A local, full-stack systematic-review management tool scoped to the **FINANCE** domain for the project: *"Explainable Artificial Intelligence and Predictive Intelligence: A Systematic Review of Healthcare, Finance, Education, and Digital Governance."*

## Architecture & Tech Stack
- **Frontend:** React (Vite), TailwindCSS, Recharts for analytics, Lucide-React for icons.
- **Backend:** Node.js, Express.
- **Database:** SQLite3 (`predictxplain-finance.db`). Data is persisted permanently on the local disk.

## Folder Layout
```text
predictxplain-finance/
├── backend/
│   ├── server.js               (Express entry point)
│   ├── db/
│   │   ├── schema.sql          (Table definitions and triggers)
│   │   └── predictxplain-finance.db (Auto-created SQLite database)
│   ├── routes/                 (API endpoints: papers, import, extraction, etc.)
│   └── utils/                  (Fuzzy dedupe logic, PRISMA counters)
├── frontend/                   (Vite + React application)
│   ├── src/
│   │   ├── components/         (Reusable UI: Sidebar, DataTable, ImportModal)
│   │   ├── pages/              (Main views: Dashboard, ScreeningTracker, etc.)
│   │   └── App.jsx             (React Router setup)
├── package.json                (Root concurrently scripts)
└── README.md
```

## How to Run

1. Open a terminal in the root `predictxplain-finance/` folder.
2. Install all dependencies (if you haven't already):
   ```bash
   npm run install:all
   ```
3. Start the application:
   ```bash
   npm run dev
   ```
   This uses `concurrently` to launch the Express backend (port 5000) and the Vite frontend (port 5173).
4. Open your browser to `http://localhost:5173`.

## Features
- **CSV Import & Manual Entry:** Includes fuzzy duplicate detection (~90% similarity threshold) preventing accidental double entries.
- **Screening Tracker:** Filter, sort, and edit papers inline. Mark papers for inclusion or exclusion with predefined reasons.
- **Extraction Table:** Auto-populates included papers for detailed data extraction regarding predictive models, XAI methods, and regulatory context.
- **Dashboard:** Live-computed PRISMA 2020 flow diagram based on the actual database state.
- **Analysis View:** Auto-generated charts and cross-tabs showing trends over years and cross-domain XAI method usage.
- **Search Log Library:** Audit trail for tracking methodology boolean queries.
- **Export:** Easily export tables to CSV via the API.
