import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "..", "data", "churn-risk.db");

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS uploads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    uploaded_at TEXT NOT NULL DEFAULT (datetime('now')),
    row_count INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS properties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    upload_id INTEGER NOT NULL,
    property_name TEXT,
    user_adoption REAL,
    conversion_rate REAL,
    FOREIGN KEY (upload_id) REFERENCES uploads(id) ON DELETE CASCADE
  );
`);

export function createUpload(filename: string, rowCount: number): number {
  const stmt = db.prepare(
    "INSERT INTO uploads (filename, row_count) VALUES (?, ?)"
  );
  const result = stmt.run(filename, rowCount);
  return result.lastInsertRowid as number;
}

export function getUploads() {
  return db.prepare("SELECT * FROM uploads ORDER BY uploaded_at DESC").all();
}

export function insertProperties(
  uploadId: number,
  properties: Record<string, unknown>[]
) {
  const stmt = db.prepare(`
    INSERT INTO properties (upload_id, property_name, user_adoption, conversion_rate)
    VALUES (?, ?, ?, ?)
  `);

  const insertMany = db.transaction((props: Record<string, unknown>[]) => {
    for (const p of props) {
      stmt.run(
        uploadId,
        p["Property Name"] ?? "",
        Number(p["User Adoption (%)"]) || 0,
        Number(p["Conversion Rate (%)"]) || 0
      );
    }
  });

  insertMany(properties);
}

export function getProperties(uploadId?: number) {
  if (uploadId) {
    return db
      .prepare("SELECT * FROM properties WHERE upload_id = ? ORDER BY id")
      .all(uploadId);
  }
  return db.prepare("SELECT * FROM properties ORDER BY id").all();
}

export function getLatestUploadId(): number | null {
  const row = db
    .prepare("SELECT id FROM uploads ORDER BY uploaded_at DESC LIMIT 1")
    .get() as { id: number } | undefined;
  return row?.id ?? null;
}

export function deleteUpload(uploadId: number) {
  db.prepare("DELETE FROM properties WHERE upload_id = ?").run(uploadId);
  db.prepare("DELETE FROM uploads WHERE id = ?").run(uploadId);
}

export default db;
