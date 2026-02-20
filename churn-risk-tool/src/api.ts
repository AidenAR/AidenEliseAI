import type { Property, UploadRecord } from "./types";

const API_BASE = "/api";

interface UploadResponse {
  success: boolean;
  uploadId: number;
  rowCount: number;
  filename: string;
}

export async function uploadCSV(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Upload failed");
  }

  return res.json();
}

export async function fetchProperties(
  uploadId?: number
): Promise<Property[]> {
  const url = uploadId
    ? `${API_BASE}/properties?uploadId=${uploadId}`
    : `${API_BASE}/properties`;

  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch properties");

  const raw = await res.json();
  return raw.map((row: Record<string, unknown>) => ({
    id: row.id as number,
    propertyName: row.property_name as string,
    userAdoption: row.user_adoption as number,
    conversionRate: row.conversion_rate as number,
  }));
}

export async function fetchUploads(): Promise<UploadRecord[]> {
  const res = await fetch(`${API_BASE}/uploads`);
  if (!res.ok) throw new Error("Failed to fetch uploads");

  const raw = await res.json();
  return raw.map((row: Record<string, unknown>) => ({
    id: row.id as number,
    filename: row.filename as string,
    uploadedAt: row.uploaded_at as string,
    rowCount: row.row_count as number,
  }));
}

export async function deleteUploadRecord(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/uploads/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete upload");
}
