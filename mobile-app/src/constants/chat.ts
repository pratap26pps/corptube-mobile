export const CHAT_QUERY_KEYS = {
  conversations: (userId: string) => ["chat", "conversations", userId] as const,
  messages: (partnerId: string) => ["chat", "messages", partnerId] as const,
  partner: (userId: string) => ["chat", "partner", userId] as const,
  group: (conversationId: string) => ["chat", "group", conversationId] as const,
  groupMessages: (conversationId: string) =>
    ["chat", "groupMessages", conversationId] as const,
};
