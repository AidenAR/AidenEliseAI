# Churn Risk Dashboard

An internal tool for identifying properties at risk of churning based on user adoption and conversion rate metrics. Upload a CSV of property data, set your risk thresholds, and instantly see which properties need attention.

## Quick Start

```bash
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

## How It Works

1. **Upload** — Drag and drop a CSV file (or click to browse). The file must contain columns: `Property Name`, `User Adoption (%)`, `Conversion Rate (%)`.
2. **Filter** — Use the sliders to set your risk thresholds. The defaults match the recommended values: adoption below 30% and conversion rate below 20%.
3. **Analyze** — The table color-codes every property with a risk level (HIGH, MED, LOW). Toggle "Show only at-risk" to focus on properties that need intervention.

All uploaded data is stored durably in a SQLite database — it persists across browser refreshes and server restarts.

## Architecture

```
Browser (React + Tailwind)
    │
    │  HTTP via Vite proxy
    ▼
Express API Server
    │
    ├── Multer → saves raw CSVs to /uploads/
    ├── PapaParse → parses CSV into rows
    └── SQLite → durable storage for all data
```

**Frontend** — React 18 with TypeScript, styled with Tailwind CSS, bundled by Vite. Five focused components handle upload, summary metrics, filter controls, the data table, and upload history.

**Backend** — Express server with three REST endpoints for uploading CSVs, querying properties, and managing upload history. Multer handles multipart file uploads.

**Storage** — SQLite (via better-sqlite3) with WAL mode for performance. Two tables: `uploads` (metadata per file) and `properties` (parsed rows linked to uploads). Raw CSV files also saved to disk as backup.

## API Endpoints

| Method | Endpoint             | Description                        |
|--------|----------------------|------------------------------------|
| POST   | `/api/upload`        | Upload a CSV file                  |
| GET    | `/api/properties`    | Get properties (optional uploadId) |
| GET    | `/api/uploads`       | List all upload records            |
| DELETE | `/api/uploads/:id`   | Delete an upload and its data      |

## Risk Classification

Properties are classified based on how they compare to the configurable thresholds:

| Risk Level | Condition                              | Badge Color |
|------------|----------------------------------------|-------------|
| **HIGH**   | Below both adoption AND conversion     | Red         |
| **MEDIUM** | Below either adoption OR conversion    | Amber       |
| **LOW**    | Above both thresholds                  | Green       |

Default thresholds: User Adoption < 30%, Conversion Rate < 20%.

## Scripts

| Command         | Description                                 |
|-----------------|---------------------------------------------|
| `npm run dev`   | Start frontend + backend in development     |
| `npm run build` | Build frontend for production               |
| `npm run server`| Start backend server only                   |

## Tech Stack

- React 18 + TypeScript
- Vite 5
- Tailwind CSS 3
- Express 4
- SQLite (better-sqlite3)
- PapaParse
- Multer
