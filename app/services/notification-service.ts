import { api } from "@/lib/api";

export interface Notification {
  id: number;
  kind: string | null;
  title: string;
  message: string;
  sentAt: string;
  read: boolean;
  opportunityId: number | null;
  applicationId: number | null;
  opportunityAvailable: boolean;
}
export interface NotificationPage {
  items: Notification[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
}
export const notificationService = {
  list: (studentId: number, page = 0, unreadOnly = false) => api.get<NotificationPage>(`/students/${studentId}/notifications?page=${page}&size=20&unreadOnly=${unreadOnly}`),
  unreadCount: (studentId: number) => api.get<{ count: number }>(`/students/${studentId}/notifications/unread-count`),
  read: (studentId: number, notificationId: number) => api.put<void>(`/students/${studentId}/notifications/${notificationId}/read`, {}),
  readAll: (studentId: number) => api.put<void>(`/students/${studentId}/notifications/read-all`, {}),
};
