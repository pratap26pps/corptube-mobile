import {
  buildMixedFeed,
  getPostContentType,
} from "@/utils/feed";
import type { FeedItem } from "@/types/feed";

export const FEED_TABS = {
  TRENDING: "TRENDING",
  NEW: "NEW",
  EVENTS: "EVENTS",
} as const;

export type FeedTab = (typeof FEED_TABS)[keyof typeof FEED_TABS];

export const SPECIAL_TAGS = Object.values(FEED_TABS);

export function normalizeAgendaTopic(raw: string | string[] | undefined): string {
  if (!raw) return "";
  const value = Array.isArray(raw) ? raw[0] : raw;
  return decodeURIComponent(String(value)).replace(/-/g, " ").trim().toUpperCase();
}

export function getEngagementScore(post: FeedItem): number {
  const comments = Number(post.totalComments ?? post.comments?.length ?? 0);
  const views = Number(post.totalViews ?? 0);
  return comments + views;
}

export function buildAgendaMixedFeed({
  posts = [],
  videos = [],
  events = [],
}: {
  posts?: FeedItem[];
  videos?: FeedItem[];
  events?: FeedItem[];
}): FeedItem[] {
  return buildMixedFeed({ posts, videos, events });
}

export function sortTrendingFeed(items: FeedItem[]): FeedItem[] {
  return [...items].sort(
    (a, b) => getEngagementScore(b) - getEngagementScore(a)
  );
}

export function sortNewFeed(items: FeedItem[]): FeedItem[] {
  return [...items].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function filterEventsFeed(items: FeedItem[]): FeedItem[] {
  return items
    .filter((item) => getPostContentType(item) === "event")
    .sort((a, b) => getEngagementScore(b) - getEngagementScore(a));
}

export function filterByTopic(items: FeedItem[], topic: string): FeedItem[] {
  const term = normalizeAgendaTopic(topic);
  if (!term || SPECIAL_TAGS.includes(term as FeedTab)) return items;

  return items.filter((item) => {
    const topicMatch = item.topic?.toUpperCase().includes(term);
    const keywordMatch = (item.keywords || []).some((kw) =>
      kw.toUpperCase().includes(term)
    );
    return topicMatch || keywordMatch;
  });
}

function searchableText(item: FeedItem): string {
  const keywords = (item.keywords || []).join(" ");
  return [
    item.title,
    item.description,
    item.topic,
    item.user?.fullName,
    item.user?.userId,
    item.user?.accountType,
    keywords,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function searchFeedItems(items: FeedItem[], query: string): FeedItem[] {
  const term = query.trim().toLowerCase();
  if (!term) return [];

  const words = term.split(/\s+/).filter(Boolean);

  return items.filter((item) => {
    const blob = searchableText(item);
    return words.every((word) => blob.includes(word));
  });
}

export function getFeedForTab(items: FeedItem[], tab: FeedTab): FeedItem[] {
  switch (tab) {
    case FEED_TABS.TRENDING:
      return sortTrendingFeed(items);
    case FEED_TABS.NEW:
      return sortNewFeed(items);
    case FEED_TABS.EVENTS:
      return filterEventsFeed(items);
    default:
      return sortNewFeed(items);
  }
}
