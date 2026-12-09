import { api } from "@/lib/api";
export type PortalRole = "STUDENT" | "RECRUITER" | "ADMIN";
export interface CurrentUser { id: number; email: string; roles: PortalRole[] }
export const authService = {
  me: () => api.get<CurrentUser>("/auth/me"),
  login: async (input: { email: string; password: string }) => { await api.post<void>("/auth/login", input); api.invalidateCsrf(); return authService.me(); },
  logout: () => api.post<void>("/auth/logout", {}),
  registerStudent: (input: { name: string; email: string; password: string; registrationNumber: string; course: string }) => api.post("/auth/register/student", input),
  registerRecruiter: (input: { name: string; email: string; password: string; type: string; organizationName?: string; description?: string; focusArea?: string; website?: string }) => api.post("/auth/register/recruiter", input),
};
