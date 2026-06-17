export const PROFILE_QUERY_KEYS = {
  user: (id: string) => ["profile", "user", id] as const,
  activity: (userId: string, days: number) =>
    ["profile", "activity", userId, days] as const,
  activityHistory: (days: number) =>
    ["profile", "activity-history", days] as const,
  saved: (page?: number) => ["profile", "saved", page ?? 1] as const,
  allUsers: (q?: string) => ["profile", "all-users", q ?? ""] as const,
};
