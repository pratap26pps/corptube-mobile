/**
 * Port of Corptube-platform/src/features/feed/services/feed.service.js
 */
import { apiClient } from "@/api/client";
import { API_ENDPOINTS, PAGINATION } from "@/constants";
import type { PaginatedResponse } from "@/types/api";
import type { FeedItem } from "@/types/feed";

export async function fetchPosts(page = 1, limit = PAGINATION.FEED_LIMIT) {
  const { data } = await apiClient.get<PaginatedResponse<FeedItem>>(
    API_ENDPOINTS.feed.posts,
    { params: { page, limit } }
  );
  return data;
}

export async function fetchVideos(page = 1, limit = PAGINATION.FEED_LIMIT) {
  const { data } = await apiClient.get<PaginatedResponse<FeedItem>>(
    API_ENDPOINTS.feed.videos,
    { params: { page, limit } }
  );
  return data;
}

export async function fetchEventPosts(page = 1, limit = PAGINATION.FEED_LIMIT) {
  const { data } = await apiClient.get<PaginatedResponse<FeedItem>>(
    API_ENDPOINTS.feed.events,
    { params: { page, limit } }
  );
  return data;
}
