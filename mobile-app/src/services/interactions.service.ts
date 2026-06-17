import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/constants";
import type { LikeResponse, SaveResponse, PostComment } from "@/types/feed";
import type { FeedItem } from "@/types/feed";
import {
  ModerationBlockedError,
  type ModerationFeedback,
} from "@/types/moderation";

export async function toggleLike(userId: string, postId: string) {
  const { data } = await apiClient.post<LikeResponse>(
    API_ENDPOINTS.feed.like(postId),
    { userId, postId }
  );
  return data;
}

export async function toggleSave(userId: string, postId: string) {
  const { data } = await apiClient.post<SaveResponse>(
    API_ENDPOINTS.feed.save(postId),
    { userId, postId }
  );
  return data;
}

export async function recordView(userId: string, postId: string) {
  try {
    const { data } = await apiClient.post<{ totalViews: number }>(
      API_ENDPOINTS.feed.view(postId),
      { userId, postId }
    );
    return data;
  } catch {
    return null;
  }
}

export async function addComment(
  userId: string,
  postId: string,
  text: string
): Promise<PostComment> {
  try {
    const { data } = await apiClient.post<{
      success: boolean;
      newComment: PostComment;
      message?: string;
    }>(API_ENDPOINTS.feed.comment(postId), { userId, postId, text });
    if (!data.success || !data.newComment) {
      throw new Error(data.message ?? "Failed to add comment");
    }
    return data.newComment;
  } catch (err: unknown) {
    const axiosErr = err as {
      response?: { data?: { message?: string; moderation?: ModerationFeedback } };
    };
    const data = axiosErr.response?.data;
    if (data?.moderation) {
      throw new ModerationBlockedError(
        data.message ?? "Comment blocked by safety systems",
        data.moderation
      );
    }
    const msg =
      data?.message ??
      (err instanceof Error ? err.message : "Failed to add comment");
    throw new Error(msg);
  }
}

export async function fetchPostDetail(postId: string): Promise<FeedItem> {
  const { data } = await apiClient.get<{ success: boolean; data: FeedItem }>(
    API_ENDPOINTS.feed.postDetail(postId)
  );
  if (!data.success || !data.data) {
    throw new Error("Post not found");
  }
  return data.data;
}
