import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePortalSession } from "@/hooks/use-portal-session";
import { notificationService } from "@/services/notification-service";
import { ApiError } from "@/lib/api";

function useStudentId() {
  const { session } = usePortalSession();
  return session?.roles.includes("STUDENT") ? session.id : undefined;
}

export function useNotifications(page: number, unreadOnly: boolean) {
  const id = useStudentId();
  return useQuery({
    queryKey: ["notifications", id, "list", page, unreadOnly],
    enabled: typeof window !== "undefined" && Boolean(id),
    queryFn: () => notificationService.list(id!, page, unreadOnly),
    refetchInterval: 30_000,
  });
}

export function useUnreadNotificationCount() {
  const id = useStudentId();
  return useQuery({
    queryKey: ["notifications", id, "unread-count"],
    enabled: typeof window !== "undefined" && Boolean(id),
    queryFn: () => notificationService.unreadCount(id!),
    refetchInterval: 30_000,
  });
}

export function useReadNotifications() {
  const id = useStudentId();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (notificationId?: number) => {
      if (!id) throw new ApiError(403, "Entre como aluno para consultar notificações.");
      return notificationId === undefined ? notificationService.readAll(id) : notificationService.read(id, notificationId);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ["notifications", id] }),
  });
}
