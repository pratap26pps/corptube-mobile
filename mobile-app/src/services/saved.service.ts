import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/constants";
import type { PaginationMeta } from "@/types/api";
import type { SavedItemsPayload } from "@/types/profile";

export async function fetchSavedItems(page = 1, limit = 50) {
  const { data } = await apiClient.get<{
    success: boolean;
    data: SavedItemsPayload;
    pagination: PaginationMeta;
  }>(API_ENDPOINTS.interactions.saved, {
    params: { page, limit, _t: Date.now() },
  });
  if (!data.success) throw new Error("Failed to load saved items");
  return data;
}
