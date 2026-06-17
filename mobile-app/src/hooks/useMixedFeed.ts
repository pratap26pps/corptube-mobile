import { useMemo, useCallback } from "react";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { patchFeedItemInCache } from "@/utils/feedCache";
import {
  fetchPosts,
  fetchVideos,
  fetchEventPosts,
} from "@/services/feed.service";
import { fetchSkills } from "@/services/skills.service";
import { fetchProjects } from "@/services/projects.service";
import { buildMixedFeed } from "@/utils/feed";
import { FEED_QUERY_KEYS, FEED_STALE_TIME, FEED_GC_TIME } from "@/constants/feed";
import type { FeedItem } from "@/types/feed";
import type { PaginatedResponse } from "@/types/api";

function useFeedInfiniteQuery(
  key: readonly string[],
  fetcher: (page: number) => Promise<PaginatedResponse<FeedItem>>
) {
  return useInfiniteQuery({
    queryKey: key,
    queryFn: ({ pageParam }) => fetcher(pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.pagination?.hasMore ? last.pagination.page + 1 : undefined,
    staleTime: FEED_STALE_TIME,
    gcTime: FEED_GC_TIME,
  });
}

export function useMixedFeed() {
  const queryClient = useQueryClient();

  const postsQuery = useFeedInfiniteQuery(FEED_QUERY_KEYS.posts, fetchPosts);
  const videosQuery = useFeedInfiniteQuery(FEED_QUERY_KEYS.videos, fetchVideos);
  const eventsQuery = useFeedInfiniteQuery(FEED_QUERY_KEYS.events, fetchEventPosts);

  const skillsQuery = useInfiniteQuery({
    queryKey: FEED_QUERY_KEYS.skills,
    queryFn: ({ pageParam }) => fetchSkills(pageParam, 12),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.pagination?.hasMore ? last.pagination.page + 1 : undefined,
    staleTime: FEED_STALE_TIME,
  });

  const projectsQuery = useInfiniteQuery({
    queryKey: FEED_QUERY_KEYS.projects,
    queryFn: ({ pageParam }) => fetchProjects(pageParam, 10),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.pagination?.hasMore ? last.pagination.page + 1 : undefined,
    staleTime: FEED_STALE_TIME,
  });

  const mixedFeed = useMemo(() => {
    const posts =
      postsQuery.data?.pages.flatMap((p) => p.data ?? []) ?? [];
    const videos =
      videosQuery.data?.pages.flatMap((p) => p.data ?? []) ?? [];
    const events =
      eventsQuery.data?.pages.flatMap((p) => p.data ?? []) ?? [];
    return buildMixedFeed({ posts, videos, events });
  }, [postsQuery.data, videosQuery.data, eventsQuery.data]);

  const skills = useMemo(
    () => skillsQuery.data?.pages.flatMap((p) => p.data ?? []) ?? [],
    [skillsQuery.data]
  );

  const projects = useMemo(
    () => projectsQuery.data?.pages.flatMap((p) => p.data ?? []) ?? [],
    [projectsQuery.data]
  );

  const isLoading =
    postsQuery.isLoading || videosQuery.isLoading || eventsQuery.isLoading;

  const isRefreshing =
    postsQuery.isRefetching ||
    videosQuery.isRefetching ||
    eventsQuery.isRefetching;

  const hasMore =
    postsQuery.hasNextPage ||
    videosQuery.hasNextPage ||
    eventsQuery.hasNextPage;

  const isFetchingMore =
    postsQuery.isFetchingNextPage ||
    videosQuery.isFetchingNextPage ||
    eventsQuery.isFetchingNextPage;

  const error =
    postsQuery.error || videosQuery.error || eventsQuery.error;

  const refresh = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: FEED_QUERY_KEYS.posts }),
      queryClient.invalidateQueries({ queryKey: FEED_QUERY_KEYS.videos }),
      queryClient.invalidateQueries({ queryKey: FEED_QUERY_KEYS.events }),
      queryClient.invalidateQueries({ queryKey: FEED_QUERY_KEYS.skills }),
      queryClient.invalidateQueries({ queryKey: FEED_QUERY_KEYS.projects }),
    ]);
  }, [queryClient]);

  const loadMore = useCallback(() => {
    if (postsQuery.hasNextPage && !postsQuery.isFetchingNextPage) {
      postsQuery.fetchNextPage();
    }
    if (videosQuery.hasNextPage && !videosQuery.isFetchingNextPage) {
      videosQuery.fetchNextPage();
    }
    if (eventsQuery.hasNextPage && !eventsQuery.isFetchingNextPage) {
      eventsQuery.fetchNextPage();
    }
  }, [postsQuery, videosQuery, eventsQuery]);

  const updateFeedItem = useCallback(
    (postId: string, patch: Partial<FeedItem>) => {
      patchFeedItemInCache(queryClient, postId, patch);
    },
    [queryClient]
  );

  return {
    mixedFeed,
    skills,
    projects,
    isLoading,
    isRefreshing,
    hasMore,
    isFetchingMore,
    error: error instanceof Error ? error.message : null,
    refresh,
    loadMore,
    updateFeedItem,
  };
}
