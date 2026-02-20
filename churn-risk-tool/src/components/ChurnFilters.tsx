interface ChurnFiltersProps {
  adoptionThreshold: number;
  conversionThreshold: number;
  showOnlyAtRisk: boolean;
  onAdoptionChange: (val: number) => void;
  onConversionChange: (val: number) => void;
  onShowOnlyAtRiskChange: (val: boolean) => void;
}

export default function ChurnFilters({
  adoptionThreshold,
  conversionThreshold,
  showOnlyAtRisk,
  onAdoptionChange,
  onConversionChange,
  onShowOnlyAtRiskChange,
}: ChurnFiltersProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Churn Risk Filters
          </h3>
          <p className="text-sm text-gray-500 mt-0.5">
            Properties below these thresholds are flagged as at-risk
          </p>
        </div>
        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <span className="text-sm font-medium text-gray-600">
            Show only at-risk
          </span>
          <div className="relative">
            <input
              type="checkbox"
              checked={showOnlyAtRisk}
              onChange={(e) => onShowOnlyAtRiskChange(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600" />
          </div>
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">
              User Adoption Threshold
            </label>
            <span className="text-sm font-bold text-brand-600 bg-brand-50 px-2.5 py-0.5 rounded-lg">
              &lt; {adoptionThreshold}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={adoptionThreshold}
            onChange={(e) => onAdoptionChange(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-thumb accent-brand-600"
          />
          <div className="flex justify-between mt-1">
            <span className="text-xs text-gray-400">0%</span>
            <span className="text-xs text-gray-400">100%</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">
              Conversion Rate Threshold
            </label>
            <span className="text-sm font-bold text-brand-600 bg-brand-50 px-2.5 py-0.5 rounded-lg">
              &lt; {conversionThreshold}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={conversionThreshold}
            onChange={(e) => onConversionChange(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-thumb accent-brand-600"
          />
          <div className="flex justify-between mt-1">
            <span className="text-xs text-gray-400">0%</span>
            <span className="text-xs text-gray-400">100%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
