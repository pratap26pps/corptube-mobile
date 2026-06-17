import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/constants";
import type { CorpEvent, EventTicket, TicketRegistrationResult } from "@/types/events";
import type { PaginationMeta } from "@/types/api";

export async function fetchEvents(params?: {
  page?: number;
  limit?: number;
  city?: string;
  upcoming?: boolean;
}) {
  const { data } = await apiClient.get<{
    success: boolean;
    data: CorpEvent[];
    pagination?: PaginationMeta;
  }>(API_ENDPOINTS.events.list, {
    params: { upcoming: true, ...params },
  });
  if (!data.success) throw new Error("Failed to load events");
  return data;
}

export async function fetchEventBySlug(slug: string): Promise<CorpEvent> {
  const { data } = await apiClient.get<{ success: boolean; data: CorpEvent }>(
    API_ENDPOINTS.events.list,
    { params: { slug } }
  );
  if (!data.success || !data.data) throw new Error("Event not found");
  return data.data;
}

/** Resolve CorpEvent from a feed post (legacy upload or linked post id). */
export async function fetchEventByFeedPost(
  postId: string,
  { fromUploadFeed = true }: { fromUploadFeed?: boolean } = {}
): Promise<CorpEvent> {
  const params = fromUploadFeed
    ? { legacyUploadId: postId }
    : { postId };

  const { data } = await apiClient.get<{ success: boolean; data: CorpEvent }>(
    API_ENDPOINTS.events.list,
    { params }
  );
  if (!data.success || !data.data) throw new Error("Event not found");
  return data.data;
}

export async function registerForEvent(payload: {
  slug: string;
  tierId: string;
}): Promise<TicketRegistrationResult> {
  const { data } = await apiClient.post<{
    success: boolean;
    data: TicketRegistrationResult;
  }>(API_ENDPOINTS.events.tickets, payload);
  if (!data.success) throw new Error("Registration failed");
  return data.data;
}

export async function fetchMyTickets(): Promise<EventTicket[]> {
  const { data } = await apiClient.get<{ success: boolean; data: EventTicket[] }>(
    API_ENDPOINTS.events.tickets
  );
  if (!data.success) throw new Error("Failed to load tickets");
  return data.data ?? [];
}
