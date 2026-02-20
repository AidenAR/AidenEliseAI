# Part 2: Churn Risk Property Viewer — Implementation Document

## Overview

An internal web application that allows teams to upload CSV files containing property
performance data and identify properties at risk of churning based on configurable
User Adoption and Conversion Rate thresholds. Built as a full-stack TypeScript
application with durable SQLite storage.

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                        Browser                          │
│                                                         │
│   ┌──────────┐  ┌──────────┐  ┌────────┐  ┌────────┐   │
│   │FileUpload│  │ Summary  │  │ Churn  │  │Property│   │
│   │Component │  │  Cards   │  │Filters │  │ Table  │   │
│   └────┬─────┘  └────▲─────┘  └───▲────┘  └───▲────┘   │
│        │             │            │            │         │
│        ▼             │            │            │         │
│   ┌────────────────────────────────────────────────┐    │
│   │              App.tsx (State Manager)            │    │
│   │   - properties[], uploads[], filter state      │    │
│   └────────────────────┬───────────────────────────┘    │
│                        │                                │
│   ┌────────────────────▼───────────────────────────┐    │
│   │              api.ts (HTTP Client)              │    │
│   │   - uploadCSV(), fetchProperties()             │    │
│   │   - fetchUploads(), deleteUploadRecord()       │    │
│   └────────────────────┬───────────────────────────┘    │
└────────────────────────┼────────────────────────────────┘
                         │  HTTP (Vite proxy :5173 → :3001)
┌────────────────────────▼────────────────────────────────┐
│                  Express Server (:3001)                  │
│                                                         │
│   POST /api/upload       ─── Multer (file storage)      │
│          │                   + PapaParse (CSV parsing)   │
│          ▼                                              │
│   GET  /api/properties   ─── Query by upload_id         │
│   GET  /api/uploads      ─── List all upload records    │
│   DEL  /api/uploads/:id  ─── Remove upload + data       │
│                                                         │
│   ┌────────────────────────────────────────────────┐    │
│   │            database.ts (Data Layer)            │    │
│   │                                                │    │
│   │   SQLite (better-sqlite3)                      │    │
│   │   ├── uploads table (metadata per CSV)         │    │
│   │   └── properties table (parsed row data)       │    │
│   │                                                │    │
│   │   File System                                  │    │
│   │   └── /uploads/ (raw CSV files on disk)        │    │
│   └────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer       | Technology                          | Purpose                                       |
|-------------|-------------------------------------|-----------------------------------------------|
| Frontend    | React 18 + TypeScript               | UI components and state management             |
| Bundler     | Vite 5                              | Dev server with HMR, proxy to backend          |
| Styling     | Tailwind CSS 3                      | Utility-first CSS for responsive, modern UI    |
| Backend     | Express 4 + TypeScript              | REST API for uploads and data retrieval        |
| File Upload | Multer                              | Multipart form handling, saves CSVs to disk    |
| CSV Parsing | PapaParse                           | Parses CSV into structured JS objects          |
| Database    | SQLite via better-sqlite3           | Durable, file-based relational storage         |
| Dev Runner  | tsx + concurrently                  | TypeScript execution and parallel dev servers  |

---

## Data Flow

### Upload Flow
1. User drags or selects a CSV file in the **FileUpload** component
2. File is sent as `multipart/form-data` to `POST /api/upload`
3. **Multer** saves the raw CSV file to `/uploads/` with a timestamped filename
4. **PapaParse** reads and parses the saved file, extracting rows with headers
5. **database.ts** creates a record in the `uploads` table and batch-inserts
   all parsed rows into the `properties` table within a SQLite transaction
6. Response returns upload ID, filename, and row count
7. Frontend refreshes both the upload history and property data

### Query Flow
1. `App.tsx` calls `fetchProperties(uploadId)` on mount and after uploads
2. `api.ts` hits `GET /api/properties?uploadId=X`
3. Backend queries SQLite for all properties belonging to that upload
4. Frontend maps snake_case DB columns to camelCase TypeScript properties
5. Data flows down to **SummaryCards**, **ChurnFilters**, and **PropertyTable**

### Filter Flow (Client-Side)
1. User adjusts sliders in **ChurnFilters** — state updates in `App.tsx`
2. `atRiskProperties` is computed: any property where `userAdoption < threshold`
   OR `conversionRate < threshold`
3. If "Show only at-risk" toggle is on, table only shows filtered results
4. **SummaryCards** recalculate totals, risk counts, and averages in real-time
5. **PropertyTable** applies risk-level badges (HIGH / MED / LOW) and
   color-codes progress bars per row

---

## Database Schema

```sql
-- Tracks each CSV upload event
CREATE TABLE uploads (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    filename    TEXT NOT NULL,
    uploaded_at TEXT NOT NULL DEFAULT (datetime('now')),
    row_count   INTEGER NOT NULL DEFAULT 0
);

-- Stores parsed property data, linked to an upload
CREATE TABLE properties (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    upload_id       INTEGER NOT NULL,
    property_name   TEXT,
    user_adoption   REAL,
    conversion_rate REAL,
    FOREIGN KEY (upload_id) REFERENCES uploads(id) ON DELETE CASCADE
);
```

**Why SQLite?**
- File-based — no external database server to install or manage
- Durable — data persists across server restarts and browser sessions
- Fast — WAL mode enabled for concurrent read performance
- Transactional — batch inserts are wrapped in a transaction for data integrity

**Dual Storage Strategy:**
- Raw CSV files are saved to disk (`/uploads/`) as a backup / audit trail
- Parsed data goes into SQLite for structured querying and fast retrieval

---

## Component Reference

### `App.tsx` — Root Component & State Manager
- Holds all application state: `properties`, `uploads`, `activeUploadId`, filter values
- Computes `atRiskProperties` and `displayedProperties` from state
- Passes data and callbacks down to child components

### `FileUpload.tsx` — CSV Upload Interface
- Drag-and-drop zone with click-to-browse fallback
- Client-side validation (CSV files only)
- Loading spinner during upload, success/error messages after
- Triggers data refresh on successful upload

### `SummaryCards.tsx` — Dashboard Metrics
- Four metric cards: Total Properties, At Risk (count + %), Healthy, Avg Adoption/Conversion
- Recalculates in real-time as filters change
- Color-coded icons (blue, red, green, indigo)

### `ChurnFilters.tsx` — Threshold Controls
- Two range sliders: User Adoption threshold (default 30%), Conversion Rate threshold (default 20%)
- "Show only at-risk" toggle switch
- Displays current threshold values in badge format

### `PropertyTable.tsx` — Data Table with Risk Indicators
- Sortable columns (click header to toggle asc/desc)
- Risk level badges per row:
  - **HIGH** (red) — below both thresholds
  - **MED** (amber) — below one threshold
  - **LOW** (green) — above both thresholds
- Progress bars for adoption and conversion that turn red when below threshold
- Row highlighting for at-risk properties
- Empty state with upload prompt when no data loaded

### `UploadHistory.tsx` — Upload Management
- Lists all previous CSV uploads with filename, row count, and timestamp
- Click to switch between datasets
- Delete button to remove uploads and their associated data
- Active upload highlighted with brand color

### `api.ts` — HTTP Client Layer
- `uploadCSV(file)` — POST multipart form to backend
- `fetchProperties(uploadId?)` — GET properties, maps DB format to frontend types
- `fetchUploads()` — GET upload history
- `deleteUploadRecord(id)` — DELETE upload and cascade-delete properties

### `types.ts` — Shared Type Definitions
- `Property` — id, propertyName, userAdoption, conversionRate
- `UploadRecord` — id, filename, uploadedAt, rowCount
- `FilterState`, `SortField`, `SortDirection`

---

## Project Structure

```
churn-risk-tool/
├── index.html                  # HTML entry point
├── package.json                # Dependencies and scripts
├── tsconfig.json               # TypeScript config (frontend)
├── tsconfig.node.json          # TypeScript config (Vite/Node)
├── vite.config.ts              # Vite config with API proxy
├── tailwind.config.js          # Tailwind theme (brand colors)
├── postcss.config.js           # PostCSS plugins
├── sample-data.csv             # Test dataset (30 properties)
│
├── server/
│   ├── index.ts                # Express server, routes, middleware
│   └── database.ts             # SQLite setup, queries, transactions
│
├── uploads/                    # Raw CSV files stored on disk
├── data/
│   └── churn-risk.db           # SQLite database file
│
└── src/
    ├── main.tsx                # React entry point
    ├── App.tsx                 # Root component, state management
    ├── api.ts                  # HTTP client for backend API
    ├── types.ts                # TypeScript interfaces
    ├── index.css               # Tailwind imports + custom styles
    ├── vite-env.d.ts           # Vite type declarations
    └── components/
        ├── FileUpload.tsx      # Drag-and-drop CSV upload
        ├── SummaryCards.tsx     # Dashboard metric cards
        ├── ChurnFilters.tsx    # Adoption + conversion sliders
        ├── PropertyTable.tsx   # Sortable table with risk badges
        └── UploadHistory.tsx   # Upload list with switch/delete
```

---

## Running the Application

```bash
cd churn-risk-tool
npm install
npm run dev
```

This starts both servers concurrently:
- **Frontend**: http://localhost:5173 (Vite dev server with HMR)
- **Backend**: http://localhost:3001 (Express API)

Vite automatically proxies `/api/*` requests to the backend.
