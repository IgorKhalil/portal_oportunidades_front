import { api } from "@/lib/api";
import type { RecruiterProfile } from "@/services/profile-service";
export const followingService = {
  list: (studentId: number) => api.get<RecruiterProfile[]>(`/students/${studentId}/following`),
  check: (studentId: number, recruiterId: number) => api.get<{ following: boolean }>(`/students/${studentId}/following/${recruiterId}`),
  follow: (studentId: number, recruiterId: number) => api.put<void>(`/students/${studentId}/following/${recruiterId}`, {}),
  unfollow: (studentId: number, recruiterId: number) => api.delete<void>(`/students/${studentId}/following/${recruiterId}`),
};
