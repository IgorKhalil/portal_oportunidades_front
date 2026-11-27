import { api } from "@/lib/api";
export interface Candidate { name: string; email: string; course?: string; semester?: number; summary?: string; skills?: string; interests?: string; experiences?: { id?: number; organization: string; position: string; description?: string; startDate: string; endDate?: string; current: boolean }[] }
export interface Application { id: number; studentId: number; candidate?: Candidate; opportunity: { id: number; title: string; modality: string; location?: string }; status: string; appliedAt: string; createdAt: string }
export interface ApplicationPage { items: Application[]; page: number; size: number; totalElements: number; totalPages: number; hasNext: boolean }
export interface StatusHistoryEntry { id: number; previousStatus?: string | null; newStatus: string; changedAt: string }
export interface SelectionStage { id: number; name: string; order: number }
export const applicationService = {
  apply: (opportunityId: number, studentId: number) => api.post<Application>(`/opportunities/${opportunityId}/applications`, { studentId }),
  listStudent: (studentId: number, page = 0, size = 20) => api.get<ApplicationPage>(`/students/${studentId}/applications?page=${page}&size=${size}`),
  getStudent: (studentId: number, applicationId: number) => api.get<Application>(`/students/${studentId}/applications/${applicationId}`),
  cancel: (studentId: number, applicationId: number) => api.post<void>(`/students/${studentId}/applications/${applicationId}/cancel`, {}),
  listCandidates: (recruiterId: number, opportunityId: number, page = 0, size = 20) => api.get<ApplicationPage>(`/recruiters/${recruiterId}/opportunities/${opportunityId}/applications?page=${page}&size=${size}`),
  updateStatus: (recruiterId: number, opportunityId: number, applicationId: number, status: string) => api.patch<Application>(`/recruiters/${recruiterId}/opportunities/${opportunityId}/applications/${applicationId}/status`, { status }),
  statusHistory: (recruiterId: number, opportunityId: number, applicationId: number) => api.get<StatusHistoryEntry[]>(`/recruiters/${recruiterId}/opportunities/${opportunityId}/applications/${applicationId}/status-history`),
  listStages: (recruiterId: number, opportunityId: number, applicationId: number) => api.get<SelectionStage[]>(`/recruiters/${recruiterId}/opportunities/${opportunityId}/applications/${applicationId}/stages`),
  configureStages: (recruiterId: number, opportunityId: number, applicationId: number, stages: { name: string }[]) => api.put<SelectionStage[]>(`/recruiters/${recruiterId}/opportunities/${opportunityId}/applications/${applicationId}/stages`, stages),
};
