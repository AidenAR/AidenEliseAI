import { useState, useEffect, useCallback } from "react";
import type { Property, UploadRecord } from "./types";
import { fetchProperties, fetchUploads, deleteUploadRecord } from "./api";
import FileUpload from "./components/FileUpload";
import SummaryCards from "./components/SummaryCards";
import ChurnFilters from "./components/ChurnFilters";
import PropertyTable from "./components/PropertyTable";
import UploadHistory from "./components/UploadHistory";

export default function App() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [uploads, setUploads] = useState<UploadRecord[]>([]);
  const [activeUploadId, setActiveUploadId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [adoptionThreshold, setAdoptionThreshold] = useState(30);
  const [conversionThreshold, setConversionThreshold] = useState(20);
  const [showOnlyAtRisk, setShowOnlyAtRisk] = useState(false);

  const loadData = useCallback(async (uploadId?: number) => {
    try {
      const [props, ups] = await Promise.all([
        fetchProperties(uploadId),
        fetchUploads(),
      ]);
      setProperties(props);
      setUploads(ups);
      if (ups.length > 0 && !uploadId) {
        setActiveUploadId(ups[0].id);
      }
    } catch (err) {
      console.error("Failed to load data:", err);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUploadSuccess = useCallback(() => {
    loadData();
  }, [loadData]);

  const handleSelectUpload = useCallback(
    (id: number) => {
      setActiveUploadId(id);
      loadData(id);
    },
    [loadData]
  );

  const handleDeleteUpload = useCallback(
    async (id: number) => {
      await deleteUploadRecord(id);
      if (activeUploadId === id) {
        setActiveUploadId(null);
        setProperties([]);
      }
      loadData();
    },
    [activeUploadId, loadData]
  );

  const atRiskProperties = properties.filter(
    (p) =>
      p.userAdoption < adoptionThreshold ||
      p.conversionRate < conversionThreshold
  );

  const displayedProperties = showOnlyAtRisk ? atRiskProperties : properties;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-brand-50/30">
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Churn Risk Dashboard
              </h1>
              <p className="text-xs text-gray-500">
                Property performance analytics
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span>
              {properties.length > 0
                ? `${properties.length} properties loaded`
                : "Ready"}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 py-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <FileUpload
              onUploadSuccess={handleUploadSuccess}
              isLoading={isLoading}
              setIsLoading={setIsLoading}
            />
          </div>
          <div>
            <UploadHistory
              uploads={uploads}
              activeUploadId={activeUploadId}
              onSelect={handleSelectUpload}
              onDelete={handleDeleteUpload}
            />
          </div>
        </div>

        {properties.length > 0 && (
          <>
            <SummaryCards
              properties={properties}
              atRiskProperties={atRiskProperties}
              adoptionThreshold={adoptionThreshold}
              conversionThreshold={conversionThreshold}
            />

            <ChurnFilters
              adoptionThreshold={adoptionThreshold}
              conversionThreshold={conversionThreshold}
              showOnlyAtRisk={showOnlyAtRisk}
              onAdoptionChange={setAdoptionThreshold}
              onConversionChange={setConversionThreshold}
              onShowOnlyAtRiskChange={setShowOnlyAtRisk}
            />

            <PropertyTable
              properties={displayedProperties}
              adoptionThreshold={adoptionThreshold}
              conversionThreshold={conversionThreshold}
            />
          </>
        )}
      </main>

      <footer className="border-t border-gray-100 mt-12">
        <div className="max-w-[1400px] mx-auto px-6 py-6 text-center text-sm text-gray-400">
          Churn Risk Dashboard &middot; EliseAI Internal Tool
        </div>
      </footer>
    </div>
  );
}
