import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import Papa from "papaparse";
import {
  createUpload,
  getUploads,
  insertProperties,
  getProperties,
  getLatestUploadId,
  deleteUpload,
} from "./database.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, "..", "uploads");
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const app = express();
app.use(cors());
app.use(express.json());

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, "_");
    cb(null, `${timestamp}-${safeName}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "text/csv" || file.originalname.endsWith(".csv")) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV files are allowed"));
    }
  },
});

app.post("/api/upload", upload.single("file"), (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "No file uploaded" });
      return;
    }

    const csvContent = fs.readFileSync(req.file.path, "utf-8");
    const parsed = Papa.parse(csvContent, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
    });

    if (parsed.errors.length > 0) {
      res.status(400).json({
        error: "CSV parsing errors",
        details: parsed.errors.slice(0, 5),
      });
      return;
    }

    const rows = parsed.data as Record<string, unknown>[];
    const uploadId = createUpload(req.file.originalname, rows.length);
    insertProperties(uploadId, rows);

    res.json({
      success: true,
      uploadId,
      rowCount: rows.length,
      filename: req.file.originalname,
    });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Failed to process upload" });
  }
});

app.get("/api/uploads", (_req, res) => {
  const uploads = getUploads();
  res.json(uploads);
});

app.get("/api/properties", (req, res) => {
  const uploadId = req.query.uploadId
    ? Number(req.query.uploadId)
    : getLatestUploadId();

  if (!uploadId) {
    res.json([]);
    return;
  }

  const properties = getProperties(uploadId);
  res.json(properties);
});

app.delete("/api/uploads/:id", (req, res) => {
  const uploadId = Number(req.params.id);
  deleteUpload(uploadId);
  res.json({ success: true });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
