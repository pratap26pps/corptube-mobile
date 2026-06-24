export const NOTIFICATION_QUERY_KEYS = {
  list: (page?: number) => ["notifications", "list", page ?? 1] as const,
  unreadCount: ["notifications", "unread-count"] as const,
};

export const NOTIFICATION_TYPE_COLORS: Record<string, string> = {
  message: "#3B82F6",
  post: "#8B5CF6",
  video: "#F43F5E",
  project: "#F59E0B",
  feed: "#10B981",
  event: "#06B6D4",
  text: "#64748B",
  monetization: "#0A66C2",
  payout: "#0A66C2",
  live: "#EF4444",
};
