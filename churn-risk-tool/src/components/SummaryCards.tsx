import type { Property } from "../types";

interface SummaryCardsProps {
  properties: Property[];
  atRiskProperties: Property[];
  adoptionThreshold: number;
  conversionThreshold: number;
}

export default function SummaryCards({
  properties,
  atRiskProperties,
  adoptionThreshold,
  conversionThreshold,
}: SummaryCardsProps) {
  const totalProperties = properties.length;
  const atRiskCount = atRiskProperties.length;
  const healthyCount = totalProperties - atRiskCount;
  const riskPercentage =
    totalProperties > 0
      ? ((atRiskCount / totalProperties) * 100).toFixed(1)
      : "0";

  const avgAdoption =
    properties.length > 0
      ? (
          properties.reduce((sum, p) => sum + p.userAdoption, 0) /
          properties.length
        ).toFixed(1)
      : "0";

  const avgConversion =
    properties.length > 0
      ? (
          properties.reduce((sum, p) => sum + p.conversionRate, 0) /
          properties.length
        ).toFixed(1)
      : "0";

  const cards = [
    {
      label: "Total Properties",
      value: totalProperties,
      subtitle: "In current dataset",
      bgLight: "bg-blue-50",
      textColor: "text-blue-700",
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
          />
        </svg>
      ),
    },
    {
      label: "At Risk",
      value: `${atRiskCount} (${riskPercentage}%)`,
      subtitle: `Adoption < ${adoptionThreshold}% or Conv. < ${conversionThreshold}%`,
      bgLight: "bg-red-50",
      textColor: "text-red-700",
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      ),
    },
    {
      label: "Healthy",
      value: healthyCount,
      subtitle: "Above both thresholds",
      bgLight: "bg-emerald-50",
      textColor: "text-emerald-700",
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      label: "Avg Adoption / Conversion",
      value: `${avgAdoption}% / ${avgConversion}%`,
      subtitle: "Across all properties",
      bgLight: "bg-brand-50",
      textColor: "text-brand-700",
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{card.label}</p>
              <p className={`text-2xl font-bold mt-1 ${card.textColor}`}>
                {card.value}
              </p>
              <p className="text-xs text-gray-400 mt-1">{card.subtitle}</p>
            </div>
            <div
              className={`${card.bgLight} ${card.textColor} p-2.5 rounded-xl`}
            >
              {card.icon}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
