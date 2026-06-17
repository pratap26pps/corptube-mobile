import type { FeedAuthor } from "./api";

export interface ChatMessage {
  _id: string;
  conversation?: string;
  sender: string;
  recipient: string;
  text?: string;
  media?: string;
  mediaType?: string;
  isRead?: boolean;
  readAt?: string;
  createdAt: string;
  status?: "sending" | "sent" | "error";
  edited?: boolean;
  clientId?: string;
}

export interface Conversation {
  _id: string;
  participants: FeedAuthor[];
  lastMessage?: ChatMessage;
  updatedAt: string;
  isGroup?: boolean;
  name?: string;
  accountTypes?: string[];
  createdBy?: FeedAuthor | string;
}
