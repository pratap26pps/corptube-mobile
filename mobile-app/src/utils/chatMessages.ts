import type { ChatMessage } from "@/types/chat";

export function sortChatMessages(messages: ChatMessage[]): ChatMessage[] {
  return [...messages].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
}

function mergeMessagePair(a: ChatMessage, b: ChatMessage): ChatMessage {
  const prefer =
    a.status === "sent" || (a.isRead && !b.isRead) || Object.keys(a).length >= Object.keys(b).length
      ? { ...b, ...a }
      : { ...a, ...b };
  return {
    ...prefer,
    isRead: a.isRead || b.isRead,
    clientId: a.clientId ?? b.clientId,
    status:
      a.status === "sent" || b.status === "sent"
        ? ("sent" as const)
        : a.status ?? b.status,
  };
}

export function dedupeChatMessages(messages: ChatMessage[]): ChatMessage[] {
  const byId = new Map<string, ChatMessage>();
  for (const message of messages) {
    const id = String(message._id);
    const existing = byId.get(id);
    byId.set(id, existing ? mergeMessagePair(existing, message) : message);
  }
  return sortChatMessages([...byId.values()]);
}

export function mergeServerWithPending(
  serverMessages: ChatMessage[],
  localMessages: ChatMessage[]
): ChatMessage[] {
  const serverIds = new Set(serverMessages.map((m) => String(m._id)));
  const pending = localMessages.filter(
    (m) =>
      String(m._id).startsWith("tmp_") ||
      m.status === "sending" ||
      (m.status === "error" && !serverIds.has(String(m._id)))
  );
  return dedupeChatMessages([...serverMessages, ...pending]);
}

export function upsertChatMessage(
  prev: ChatMessage[],
  incoming: ChatMessage,
  myId?: string
): ChatMessage[] {
  const incomingId = String(incoming._id);
  const isMine = !!myId && String(incoming.sender) === String(myId);

  const withoutIncomingId = prev.filter((m) => String(m._id) !== incomingId);

  if (isMine) {
    const tmpIndex = withoutIncomingId.findIndex(
      (m) =>
        String(m._id).startsWith("tmp_") &&
        String(m.sender) === String(myId) &&
        m.status === "sending"
    );
    if (tmpIndex >= 0) {
      const tmp = withoutIncomingId[tmpIndex];
      const next = [...withoutIncomingId];
      next[tmpIndex] = {
        ...incoming,
        status: "sent",
        clientId: tmp.clientId,
      };
      return dedupeChatMessages(next);
    }
  }

  return dedupeChatMessages([
    ...withoutIncomingId,
    {
      ...incoming,
      status: isMine ? ("sent" as const) : undefined,
    },
  ]);
}

export function finalizeOutgoingMessage(
  prev: ChatMessage[],
  clientId: string,
  saved: ChatMessage
): ChatMessage[] {
  const savedId = String(saved._id);
  const withoutDuplicate = prev.filter(
    (m) => String(m._id) !== savedId || m._id === clientId
  );
  const tmpIndex = withoutDuplicate.findIndex((m) => m._id === clientId);

  if (tmpIndex >= 0) {
    const next = [...withoutDuplicate];
    next[tmpIndex] = { ...saved, status: "sent", clientId };
    return dedupeChatMessages(next);
  }

  return dedupeChatMessages([...withoutDuplicate, { ...saved, status: "sent" }]);
}

export function canEditChatMessage(message: ChatMessage, myId?: string): boolean {
  if (!myId || String(message.sender) !== String(myId)) return false;
  if (message.status === "sending" || message.status === "error") return false;
  if (String(message._id).startsWith("tmp_")) return false;
  return !!message.text?.trim();
}

export function canDeleteChatMessage(message: ChatMessage, myId?: string): boolean {
  if (!myId || String(message.sender) !== String(myId)) return false;
  if (message.status === "sending") return false;
  if (String(message._id).startsWith("tmp_")) return false;
  return true;
}

export function chatMessageKey(message: ChatMessage): string {
  if (message.clientId) return message.clientId;
  const id = String(message._id);
  if (!id.startsWith("tmp_")) return id;
  return `${id}-${message.createdAt}`;
}
