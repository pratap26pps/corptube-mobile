import type { FeedItem } from "@/types/feed";

/** Ported from Corptube-platform/src/shared/utils/postType.js */

export function isEventPost(post: FeedItem | null | undefined): boolean {
  if (!post) return false;
  if (post.contentType === "event") return true;
  return post.price != null && post.address != null && !post.videoUrl;
}

export function getPostContentType(
  post: FeedItem | null | undefined
): "image" | "video" | "event" {
  if (!post) return "image";
  if (post.contentType === "video" || post.videoUrl) return "video";
  if (post.contentType === "event" || isEventPost(post)) return "event";
  return "image";
}

export function tagFeedPosts({
  posts = [],
  videos = [],
  events = [],
}: {
  posts?: FeedItem[];
  videos?: FeedItem[];
  events?: FeedItem[];
}): FeedItem[] {
  const imagePosts = posts
    .filter((p) => !isEventPost(p))
    .map((p) => ({ ...p, contentType: "image" as const }));
  const legacyEventPosts = posts
    .filter((p) => isEventPost(p))
    .map((p) => ({ ...p, contentType: "event" as const }));

  return [
    ...imagePosts,
    ...legacyEventPosts,
    ...videos.map((p) => ({ ...p, contentType: "video" as const })),
    ...events.map((p) => ({ ...p, contentType: "event" as const })),
  ];
}

export function buildMixedFeed({
  posts = [],
  videos = [],
  events = [],
}: {
  posts?: FeedItem[];
  videos?: FeedItem[];
  events?: FeedItem[];
}): FeedItem[] {
  return tagFeedPosts({ posts, videos, events }).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function formatFeedTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export function getFeedMediaUrl(item: FeedItem): string | undefined {
  if (getPostContentType(item) === "video") {
    return item.thumbnailUrl || item.imageUrl;
  }
  return item.imageUrl || item.thumbnailUrl;
}
