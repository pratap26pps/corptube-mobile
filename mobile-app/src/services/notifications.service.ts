import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/constants";
import type { NotificationsResponse } from "@/types/notifications";

export async function fetchNotifications(params?: {
  page?: number;
  limit?: number;
}): Promise<NotificationsResponse> {
  const { data } = await apiClient.get<
    NotificationsResponse & { success: boolean }
  >(API_ENDPOINTS.notifications.list, { params: { limit: 30, ...params } });
  if (!data.success) throw new Error("Failed to load notifications");
  return data;
}

export async function fetchUnreadCount(): Promise<number> {
  const { data } = await apiClient.get<{
    success: boolean;
    unreadCount: number;
  }>(API_ENDPOINTS.notifications.list, { params: { count: "true" } });
  if (!data.success) throw new Error("Failed to load count");
  return data.unreadCount ?? 0;
}

export async function markNotificationsRead(payload: {
  ids?: string[];
  all?: boolean;
}): Promise<{ unreadCount: number }> {
  const { data } = await apiClient.put<{
    success: boolean;
    unreadCount: number;
  }>(API_ENDPOINTS.notifications.list, payload);
  if (!data.success) throw new Error("Failed to update notifications");
  return { unreadCount: data.unreadCount ?? 0 };
}

export async function savePushToken(token: string): Promise<void> {
  const { data } = await apiClient.post<{ success: boolean }>(
    API_ENDPOINTS.notifications.saveToken,
    { token }
  );
  if (!data.success) throw new Error("Failed to save push token");
}
