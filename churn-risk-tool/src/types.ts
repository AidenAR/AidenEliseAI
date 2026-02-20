export interface Property {
  id: number;
  propertyName: string;
  userAdoption: number;
  conversionRate: number;
}

export interface UploadRecord {
  id: number;
  filename: string;
  uploadedAt: string;
  rowCount: number;
}

export interface FilterState {
  adoptionThreshold: number;
  conversionThreshold: number;
  showOnlyAtRisk: boolean;
}

export type SortField = keyof Property;
export type SortDirection = "asc" | "desc";
