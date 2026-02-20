import type { UploadRecord } from "../types";

interface UploadHistoryProps {
  uploads: UploadRecord[];
  activeUploadId: number | null;
  onSelect: (id: number) => void;
  onDelete: (id: number) => void;
}

export default function UploadHistory({
  uploads,
  activeUploadId,
  onSelect,
  onDelete,
}: UploadHistoryProps) {
  if (uploads.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
        Upload History
      </h3>
      <div className="space-y-2">
        {uploads.map((u) => (
          <div
            key={u.id}
            className={`flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all ${
              activeUploadId === u.id
                ? "bg-brand-50 border border-brand-200"
                : "bg-gray-50 border border-transparent hover:bg-gray-100"
            }`}
            onClick={() => onSelect(u.id)}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  activeUploadId === u.id
                    ? "bg-brand-100 text-brand-600"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {u.filename}
                </p>
                <p className="text-xs text-gray-400">
                  {u.rowCount} properties &middot;{" "}
                  {new Date(u.uploadedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(u.id);
              }}
              className="text-gray-300 hover:text-red-500 transition-colors p-1 flex-shrink-0"
              title="Delete upload"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
