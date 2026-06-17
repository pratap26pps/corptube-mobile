import { useMutation } from "@tanstack/react-query";
import { useCallback, useRef } from "react";
import { useRouter } from "expo-router";
import {
  toggleLike,
  toggleSave,
  recordView,
} from "@/services/interactions.service";
import {
  isUserInList,
  toggleUserInList,
} from "@/utils/interactions";
import type { FeedItem } from "@/types/feed";

interface UseFeedInteractionsOptions {
  userId?: string;
  onUpdate: (postId: string, patch: Partial<FeedItem>) => void;
}

export function useFeedInteractions({
  userId,
  onUpdate,
}: UseFeedInteractionsOptions) {
  const router = useRouter();
  const viewedRef = useRef<Set<string>>(new Set());

  const requireAuth = useCallback(() => {
    router.push("/(auth)/login");
  }, [router]);

  const likeMutation = useMutation({
    mutationFn: ({
      postId,
    }: {
      postId: string;
      currentlyLiked: boolean;
      totalLikes: number;
      likedBy: string[];
    }) => {
      if (!userId) throw new Error("Login required");
      return toggleLike(userId, postId);
    },
    onMutate: ({ postId, currentlyLiked, totalLikes, likedBy }) => {
      const nextLiked = !currentlyLiked;
      onUpdate(postId, {
        totalLikes: Math.max(0, currentlyLiked ? totalLikes - 1 : totalLikes + 1),
        likedBy: toggleUserInList(likedBy, userId!, nextLiked),
      });
    },
    onSuccess: (data) => {
      onUpdate(data.postId, {
        totalLikes: data.totalLikes,
        likedBy: data.likedBy ?? toggleUserInList([], userId!, data.liked),
      });
    },
    onError: (_err, { postId, totalLikes, currentlyLiked, likedBy }) => {
      onUpdate(postId, {
        totalLikes,
        likedBy: toggleUserInList(likedBy, userId!, currentlyLiked),
      });
    },
  });

  const saveMutation = useMutation({
    mutationFn: ({
      postId,
    }: {
      postId: string;
      currentlySaved: boolean;
      totalSaved: number;
    }) => {
      if (!userId) throw new Error("Login required");
      return toggleSave(userId, postId);
    },
    onMutate: async ({ postId, currentlySaved, totalSaved }) => {
      onUpdate(postId, {
        totalSaved: currentlySaved
          ? Math.max(0, (totalSaved ?? 0) - 1)
          : (totalSaved ?? 0) + 1,
      });
    },
    onSuccess: (data, { postId }) => {
      onUpdate(postId, {
        totalSaved: data.totalSaved,
        savedBy: data.savedBy,
      });
    },
    onError: (_err, { postId, totalSaved, currentlySaved }) => {
      onUpdate(postId, {
        totalSaved: currentlySaved ? (totalSaved ?? 0) + 1 : totalSaved,
      });
    },
  });

  const handleLike = useCallback(
    (item: FeedItem) => {
      if (!userId) {
        requireAuth();
        return;
      }
      const currentlyLiked = isUserInList(item.likedBy, userId);
      likeMutation.mutate({
        postId: item._id,
        currentlyLiked,
        totalLikes: item.totalLikes ?? 0,
        likedBy: item.likedBy ?? [],
      });
    },
    [userId, likeMutation, requireAuth]
  );

  const handleSave = useCallback(
    (item: FeedItem) => {
      if (!userId) {
        requireAuth();
        return;
      }
      const currentlySaved = isUserInList(item.savedBy, userId);
      saveMutation.mutate({
        postId: item._id,
        currentlySaved,
        totalSaved: item.totalSaved ?? 0,
      });
    },
    [userId, saveMutation, requireAuth]
  );

  const trackView = useCallback(
    (postId: string) => {
      if (!userId || viewedRef.current.has(postId)) return;
      viewedRef.current.add(postId);
      recordView(userId, postId);
    },
    [userId]
  );

  return {
    handleLike,
    handleSave,
    trackView,
    requireAuth,
    isLiking: likeMutation.isPending,
    isSaving: saveMutation.isPending,
  };
}
