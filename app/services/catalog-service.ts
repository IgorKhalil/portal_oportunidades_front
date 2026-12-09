import { api } from "@/lib/api";

export type CatalogCategory = "OPPORTUNITY_MODALITY" | "RECRUITER_TYPE";
export interface CatalogItem { id: number; category: CatalogCategory; code: string; label: string; active: boolean }

export const catalogService = {
  list: (category: CatalogCategory, includeInactive = false) => api.get<CatalogItem[]>(`/catalogs/${category}${includeInactive ? "?includeInactive=true" : ""}`),
  create: (category: CatalogCategory, body: { code: string; label: string }) => api.post<CatalogItem>(`/catalogs/${category}`, body),
  update: (category: CatalogCategory, code: string, body: { label: string; active?: boolean }) => api.patch<CatalogItem>(`/catalogs/${category}/${encodeURIComponent(code)}`, body),
};
