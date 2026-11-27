import { api } from "@/lib/api";
import type { Opportunity } from "@/services/opportunity-service";
import type { RecruiterProfile } from "@/services/profile-service";

export interface SpringPage<T> { content: T[]; number: number; size: number; totalElements: number; totalPages: number; first: boolean; last: boolean; numberOfElements: number; empty: boolean }
export interface AdminUser { id: number; name: string; email: string; active: boolean; roles: string[] }

export const administrationService = {
  authorizeRecruiter: (recruiterId: number) => api.put<void>(`/admin/recruiters/${recruiterId}/authorization`, {}),
  pendingRecruiters: (page = 0, size = 20) => api.get<SpringPage<RecruiterProfile>>(`/admin/recruiters/pending?page=${page}&size=${size}`),
  listUsers: (page = 0, size = 20) => api.get<SpringPage<AdminUser>>(`/admin/users?page=${page}&size=${size}`),
  suspendUser: (userId: number) => api.put<void>(`/admin/users/${userId}/suspension`, {}),
  reactivateUser: (userId: number) => api.delete<void>(`/admin/users/${userId}/suspension`),
  listOpportunities: (page = 0, size = 20) => api.get<SpringPage<Opportunity>>(`/admin/opportunities?page=${page}&size=${size}`),
  closeOpportunity: (opportunityId: number) => api.put<void>(`/admin/opportunities/${opportunityId}/moderation/close`, {}),
  removeOpportunity: (opportunityId: number) => api.delete<void>(`/admin/opportunities/${opportunityId}/moderation`),
};
