import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/constants";
import type { ChatMessage, Conversation } from "@/types/chat";

export async function fetchConversations(userId: string): Promise<Conversation[]> {
  const { data } = await apiClient.get<{
    success: boolean;
    conversations: Conversation[];
  }>(API_ENDPOINTS.chat.conversations(userId));
  if (!data.success) throw new Error("Failed to load conversations");
  return data.conversations ?? [];
}

export async function fetchChatMessages(partnerId: string): Promise<ChatMessage[]> {
  const { data } = await apiClient.get<{
    success: boolean;
    messages: ChatMessage[];
  }>(API_ENDPOINTS.chat.history(partnerId));
  if (!data.success) throw new Error("Failed to load messages");
  return data.messages ?? [];
}

export async function clearChatMessages(partnerId: string) {
  const { data } = await apiClient.delete<{ success: boolean; deletedCount?: number }>(
    API_ENDPOINTS.chat.clear(partnerId)
  );
  if (!data.success) throw new Error("Failed to clear chat");
  return data;
}

export async function sendChatMessageRest(payload: {
  to: string;
  text: string;
  conversationId?: string;
  media?: string;
  mediaType?: string;
}) {
  const { data } = await apiClient.post<{
    success: boolean;
    message: ChatMessage;
  }>(API_ENDPOINTS.chat.send, payload);
  if (!data.success) throw new Error("Failed to send message");
  return data.message;
}

export async function createGroupChat(payload: {
  name?: string;
  accountTypes?: string[];
  participantIds?: string[];
}) {
  const { data } = await apiClient.post<{
    success: boolean;
    conversation: Conversation;
    message?: string;
  }>(API_ENDPOINTS.chat.createGroup, payload);
  if (!data.success) throw new Error(data.message || "Failed to create group");
  return data.conversation;
}

export async function fetchGroupChat(conversationId: string): Promise<Conversation> {
  const { data } = await apiClient.get<{
    success: boolean;
    conversation: Conversation;
  }>(API_ENDPOINTS.chat.group(conversationId));
  if (!data.success) throw new Error("Failed to load group");
  return data.conversation;
}

export async function fetchGroupMessages(conversationId: string): Promise<ChatMessage[]> {
  const { data } = await apiClient.get<{
    success: boolean;
    messages: ChatMessage[];
  }>(API_ENDPOINTS.chat.groupMessages(conversationId));
  if (!data.success) throw new Error("Failed to load group messages");
  return data.messages ?? [];
}

export async function addGroupMembers(
  conversationId: string,
  participantIds: string[]
): Promise<Conversation> {
  const { data } = await apiClient.post<{
    success: boolean;
    conversation: Conversation;
    message?: string;
  }>(API_ENDPOINTS.chat.groupMembers(conversationId), { participantIds });
  if (!data.success) throw new Error(data.message || "Failed to add members");
  return data.conversation;
}

export async function deleteGroupChat(conversationId: string): Promise<void> {
  const { data } = await apiClient.delete<{
    success: boolean;
    message?: string;
  }>(API_ENDPOINTS.chat.group(conversationId));
  if (!data.success) throw new Error(data.message || "Failed to delete group");
}

export async function leaveGroupChat(conversationId: string): Promise<{
  dissolved: boolean;
  message?: string;
}> {
  const { data } = await apiClient.post<{
    success: boolean;
    dissolved?: boolean;
    message?: string;
  }>(API_ENDPOINTS.chat.leaveGroup(conversationId));
  if (!data.success) throw new Error(data.message || "Failed to leave group");
  return { dissolved: !!data.dissolved, message: data.message };
}
