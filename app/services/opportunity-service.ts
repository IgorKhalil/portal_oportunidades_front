import { api } from "@/lib/api";
export interface Opportunity { id: number; recruiterId: number; title: string; description: string; requirements?: string; modality: string; area?: string; location?: string; vacancyCount: number; registrationStartsAt: string; registrationEndsAt: string; status: string; selectionStage?: "REVIEW" | "INTERVIEW" | "FINALIZED"; registrationsClosedAt?: string | null; createdAt: string }
export interface PublicOpportunitySummary { id: number; recruiterId: number; title: string; modality: string; area?: string; location?: string; vacancyCount: number; registrationStartsAt: string; registrationEndsAt: string; status: string; selectionStage?: "REVIEW" | "INTERVIEW" | "FINALIZED"; registrationsClosedAt?: string | null; createdAt: string }
export interface PublicOpportunityFilters { cursor?: string; limit?: number; q?: string; modality?: string; location?: string; area?: string; deadlineFrom?: string; deadlineTo?: string }
export interface OpportunityPage { items: PublicOpportunitySummary[]; nextCursor?: string | null; hasNext: boolean }
export const opportunityService = {
  listPublic: (filters: PublicOpportunityFilters = {}) => { const query = new URLSearchParams(); for (const [key, value] of Object.entries(filters)) if (value !== undefined && value !== "") query.set(key, String(value)); const search = query.toString(); return api.get<OpportunityPage>(`/opportunities${search ? `?${search}` : ""}`); },
  getPublic: (id: string | number) => api.get<Opportunity>(`/opportunities/${id}`),
  listOwned: (recruiterId: number) => api.get<Opportunity[]>(`/recruiters/${recruiterId}/opportunities`),
  getOwned: (recruiterId: number, id: string | number) => api.get<Opportunity>(`/recruiters/${recruiterId}/opportunities/${id}`),
  create: (recruiterId: number, body: unknown) => api.post<Opportunity>(`/recruiters/${recruiterId}/opportunities`, body),
  update: (recruiterId: number, id: string | number, body: unknown) => api.put<Opportunity>(`/recruiters/${recruiterId}/opportunities/${id}`, body),
  publish: (recruiterId: number, id: number) => api.post<Opportunity>(`/recruiters/${recruiterId}/opportunities/${id}/publish`, {}),
  close: (recruiterId: number, id: number) => api.post<Opportunity>(`/recruiters/${recruiterId}/opportunities/${id}/close`, {}),
};
