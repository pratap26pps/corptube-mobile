export const EVENTS_QUERY_KEYS = {
  list: (upcoming?: boolean) => ["events", "list", upcoming ?? true] as const,
  detail: (slug: string) => ["events", "detail", slug] as const,
  tickets: ["events", "my-tickets"] as const,
};
