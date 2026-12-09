import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ApiError } from "@/lib/api";
import { authService, type CurrentUser } from "@/services/auth-service";
import type { DemoRole } from "@/lib/ufma";

const roleMap = { STUDENT: "aluno", RECRUITER: "recrutador", ADMIN: "administrador" } as const;
export function usePortalSession() {
  const query = useQuery<CurrentUser>({
    queryKey: ["portal-session"],
    queryFn: authService.me,
    enabled: typeof window !== "undefined",
    retry: (count, error) => !(error instanceof ApiError && error.status === 401) && count < 1,
    staleTime: 0,
  });
  const [selected, setSelected] = useState<DemoRole | null>(null);
  const roles: DemoRole[] = (query.data?.roles ?? []).map((role) => roleMap[role]);
  return {
    session: query.data,
    status: query.isPending ? "loading" : "ready",
    roles,
    role: selected && roles.includes(selected) ? selected : roles[0] ?? "visitante",
    setSelected,
  };
}

export async function portalSignOut() {
  await authService.logout();
  window.location.assign("/");
}

export function usePortalSignOut() {
  const queryClient = useQueryClient();
  return async () => {
    await authService.logout();
    await queryClient.clear();
    window.location.assign("/");
  };
}
