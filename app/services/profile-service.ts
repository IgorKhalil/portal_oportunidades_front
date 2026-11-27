import { api } from "@/lib/api";
export interface StudentProfile { id: number; name: string; email: string; registrationNumber: string; course: string; semester?: number; phone?: string; summary?: string; skills?: string; interests?: string; experiences: { id?: number; organization: string; position: string; description?: string; startDate: string; endDate?: string; current: boolean }[] }
export interface RecruiterProfile { id: number; name: string; type: string; organizationName?: string | null; description?: string | null; focusArea?: string | null; website?: string | null; authorized: boolean }
export const profileService = {
  publicStudent: (id: number) => api.get<StudentProfile>(`/public/students/${id}`),
  publicRecruiter: (id: number) => api.get<RecruiterProfile>(`/public/recruiters/${id}`),
  student: (id: number) => api.get<StudentProfile>(`/students/${id}/profile`),
  updateStudent: (id: number, body: unknown) => api.put<StudentProfile>(`/students/${id}/profile`, body),
  resume: (id: number) => api.get<ArrayBuffer>(`/students/${id}/resume`),
  recruiter: (id: number) => api.get<RecruiterProfile>(`/recruiters/${id}/profile`),
  updateRecruiter: (id: number, body: unknown) => api.put<RecruiterProfile>(`/recruiters/${id}/profile`, body),
};
