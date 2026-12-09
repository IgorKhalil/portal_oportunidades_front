import { api } from "@/lib/api";
export interface Candidate { name: string; email: string; course?: string; semester?: number; summary?: string; skills?: string; interests?: string; experiences?: { id?: number; organization: string; position: string; description?: string; startDate: string; endDate?: string; current: boolean }[] }
export interface Application { id: number; studentId: number; candidate?: Candidate; opportunity: { id: number; title: string; modality: string; location?: string }; status: string; selectionStage: SelectionStage; appliedAt: string; createdAt: string }
export interface CandidateFilters { name?: string; course?: string; semesterFrom?: number; semesterTo?: number; status?: string }
export interface ApplicationPage { items: Application[]; page: number; size: number; totalElements: number; totalPages: number; hasNext: boolean }
export interface StatusHistoryEntry { id: number; previousStatus?: string | null; newStatus: string; changedAt: string }
export type SelectionStage = "REVIEW" | "INTERVIEW" | "FINALIZED";
export interface SelectionProcess { opportunityId: number; stage: SelectionStage; stages: SelectionStage[]; registrationsClosed: boolean; canConclude: boolean; eligibleCount: number }
export interface SelectionCandidate { applicationId: number; name: string }
export interface SelectionPreview { stage: SelectionStage; selected: SelectionCandidate[]; rejected: SelectionCandidate[]; confirmationToken: string; expiresAt: string }
export interface ApplicationSelection { stage: SelectionStage; status: string; opportunityStage: SelectionStage; stages: SelectionStage[] }
export const applicationService = {
  candidate: (recruiterId: number, opportunityId: number, applicationId: number) => api.get<Candidate>(`/recruiters/${recruiterId}/opportunities/${opportunityId}/applications/${applicationId}/candidate`),
  selection: (recruiterId: number, opportunityId: number) => api.get<SelectionProcess>(`/recruiters/${recruiterId}/opportunities/${opportunityId}/selection`),
  closeRegistrations: (recruiterId: number, opportunityId: number) => api.post<SelectionProcess>(`/recruiters/${recruiterId}/opportunities/${opportunityId}/selection/registrations/close`, {}),
  previewSelection: (recruiterId: number, opportunityId: number, selectedApplicationIds: number[]) => api.post<SelectionPreview>(`/recruiters/${recruiterId}/opportunities/${opportunityId}/selection/preview`, { selectedApplicationIds }),
  confirmSelection: (recruiterId: number, opportunityId: number, selectedApplicationIds: number[], confirmationToken: string) => api.post<SelectionProcess>(`/recruiters/${recruiterId}/opportunities/${opportunityId}/selection/confirm`, { selectedApplicationIds, confirmationToken }),
  studentSelection: (studentId: number, applicationId: number) => api.get<ApplicationSelection>(`/students/${studentId}/applications/${applicationId}/selection`),
  apply: (opportunityId: number, studentId: number) => api.post<Application>(`/opportunities/${opportunityId}/applications`, { studentId }),
  listStudent: (studentId: number, page = 0, size = 20) => api.get<ApplicationPage>(`/students/${studentId}/applications?page=${page}&size=${size}`),
  getStudent: (studentId: number, applicationId: number) => api.get<Application>(`/students/${studentId}/applications/${applicationId}`),
  cancel: (studentId: number, applicationId: number) => api.post<void>(`/students/${studentId}/applications/${applicationId}/cancel`, {}),
  listCandidates: (recruiterId: number, opportunityId: number, page = 0, size = 20, filters: CandidateFilters = {}) => {
    const query = new URLSearchParams({ page: String(page), size: String(size) });
    for (const [key, value] of Object.entries(filters)) if (value !== undefined && value !== "") query.set(key, String(value));
    return api.get<ApplicationPage>(`/recruiters/${recruiterId}/opportunities/${opportunityId}/applications?${query}`);
  },
  statusHistory: (recruiterId: number, opportunityId: number, applicationId: number) => api.get<StatusHistoryEntry[]>(`/recruiters/${recruiterId}/opportunities/${opportunityId}/applications/${applicationId}/status-history`),
};
