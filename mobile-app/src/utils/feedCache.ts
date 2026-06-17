import type { QueryClient, InfiniteData } from "@tanstack/react-query";
import { FEED_QUERY_KEYS } from "@/constants/feed";
import type { FeedItem } from "@/types/feed";
import type { PaginatedResponse } from "@/types/api";

type FeedInfiniteData = InfiniteData<PaginatedResponse<FeedItem>, number>;

export function patchFeedItemInCache(
  queryClient: QueryClient,
  postId: string,
  patch: Partial<FeedItem>
) {
  const keys = [
    FEED_QUERY_KEYS.posts,
    FEED_QUERY_KEYS.videos,
    FEED_QUERY_KEYS.events,
  ];

  keys.forEach((key) => {
    queryClient.setQueryData<FeedInfiniteData>(key, (old: FeedInfiniteData | undefined) => {
      if (!old) return old;
      return {
        ...old,
        pages: old.pages.map((page: PaginatedResponse<FeedItem>) => ({
          ...page,
          data: page.data.map((item: FeedItem) =>
            item._id === postId ? { ...item, ...patch } : item
          ),
        })),
      };
    });
  });

  queryClient.setQueryData<FeedItem>(
    FEED_QUERY_KEYS.postDetail(postId),
    (old: FeedItem | undefined) => (old ? { ...old, ...patch } : old)
  );
}
