import { useState } from "react";
import type { Property, SortField, SortDirection } from "../types";

interface PropertyTableProps {
  properties: Property[];
  adoptionThreshold: number;
  conversionThreshold: number;
}

function getRiskLevel(
  p: Property,
  adoptionThreshold: number,
  conversionThreshold: number
): "high" | "medium" | "low" {
  const belowAdoption = p.userAdoption < adoptionThreshold;
  const belowConversion = p.conversionRate < conversionThreshold;

  if (belowAdoption && belowConversion) return "high";
  if (belowAdoption || belowConversion) return "medium";
  return "low";
}

const columns: { key: SortField; label: string; align?: string }[] = [
  { key: "propertyName", label: "Property Name" },
  { key: "userAdoption", label: "User Adoption (%)", align: "right" },
  { key: "conversionRate", label: "Conversion Rate (%)", align: "right" },
];

export default function PropertyTable({
  properties,
  adoptionThreshold,
  conversionThreshold,
}: PropertyTableProps) {
  const [sortField, setSortField] = useState<SortField>("userAdoption");
  const [sortDir, setSortDir] = useState<SortDirection>("asc");

  const sorted = [...properties].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];
    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortDir === "asc"
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }
    const aNum = Number(aVal);
    const bNum = Number(bVal);
    return sortDir === "asc" ? aNum - bNum : bNum - aNum;
  });

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  if (properties.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
          <svg
            className="w-8 h-8 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
        </div>
        <p className="text-gray-500 font-medium">No properties to display</p>
        <p className="text-gray-400 text-sm mt-1">
          Upload a CSV file to get started
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Properties</h3>
          <p className="text-sm text-gray-500">
            {properties.length} properties &middot; sorted by{" "}
            {columns.find((c) => c.key === sortField)?.label ?? sortField} (
            {sortDir === "asc" ? "low to high" : "high to low"})
          </p>
        </div>
        <span className="text-xs bg-gray-100 text-gray-500 px-3 py-1.5 rounded-lg font-medium">
          Click headers to sort
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50/80">
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-24">
                Risk Level
              </th>
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  className={`px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-brand-600 transition-colors select-none ${
                    col.align === "right" ? "text-right" : "text-left"
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    {sortField === col.key && (
                      <svg
                        className={`w-3.5 h-3.5 transition-transform ${
                          sortDir === "desc" ? "rotate-180" : ""
                        }`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {sorted.map((p) => {
              const risk = getRiskLevel(
                p,
                adoptionThreshold,
                conversionThreshold
              );
              const atRisk = risk !== "low";

              return (
                <tr
                  key={p.id}
                  className={`transition-colors ${
                    atRisk
                      ? "bg-red-50/40 hover:bg-red-50/70"
                      : "hover:bg-gray-50/50"
                  }`}
                >
                  <td className="px-5 py-4">
                    {risk === "high" && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">
                        <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                        HIGH
                      </span>
                    )}
                    {risk === "medium" && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700">
                        <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                        MED
                      </span>
                    )}
                    {risk === "low" && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                        LOW
                      </span>
                    )}
                  </td>

                  <td className="px-5 py-4">
                    <span className="font-semibold text-gray-900">
                      {p.propertyName}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            p.userAdoption < adoptionThreshold
                              ? "bg-red-500"
                              : "bg-emerald-500"
                          }`}
                          style={{
                            width: `${Math.min(p.userAdoption, 100)}%`,
                          }}
                        />
                      </div>
                      <span
                        className={`font-semibold tabular-nums min-w-[3rem] ${
                          p.userAdoption < adoptionThreshold
                            ? "text-red-600"
                            : "text-gray-900"
                        }`}
                      >
                        {p.userAdoption}%
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            p.conversionRate < conversionThreshold
                              ? "bg-red-500"
                              : "bg-emerald-500"
                          }`}
                          style={{
                            width: `${Math.min(p.conversionRate, 100)}%`,
                          }}
                        />
                      </div>
                      <span
                        className={`font-semibold tabular-nums min-w-[3rem] ${
                          p.conversionRate < conversionThreshold
                            ? "text-red-600"
                            : "text-gray-900"
                        }`}
                      >
                        {p.conversionRate}%
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
