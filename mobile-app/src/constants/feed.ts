export const FEED_QUERY_KEYS = {
  posts: ["feed", "posts"] as const,
  videos: ["feed", "videos"] as const,
  events: ["feed", "events"] as const,
  skills: ["feed", "skills"] as const,
  projects: ["feed", "projects"] as const,
  postDetail: (id: string) => ["feed", "post", id] as const,
};

export const FEED_STALE_TIME = 60_000;
export const FEED_GC_TIME = 5 * 60_000;
