import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/constants";
import type { ActivityHistoryItem, ActivitySummary } from "@/types/profile";

export async function fetchActivitySummary(
  userId: string,
  days = 7
): Promise<ActivitySummary> {
  const { data } = await apiClient.get<{ success: boolean; data: ActivitySummary }>(
    API_ENDPOINTS.activity,
    { params: { userId, days } }
  );
  if (!data.success) throw new Error("Failed to load activity");
  return data.data;
}

export async function fetchActivityHistory(days = 90) {
  const { data } = await apiClient.get<{
    success: boolean;
    data: { items: ActivityHistoryItem[] };
  }>(API_ENDPOINTS.activity, { params: { action: "history", days } });
  if (!data.success) throw new Error("Failed to load history");
  return data.data.items;
}
