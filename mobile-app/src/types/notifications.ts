import type { FeedAuthor } from "./api";

export interface AppNotification {
  _id: string;
  type: string;
  typeLabel?: string;
  title: string;
  body?: string;
  read: boolean;
  createdAt: string;
  link?: string;
  targetId?: string;
  senderId?: FeedAuthor | string;
}

export interface NotificationsResponse {
  notifications: AppNotification[];
  unreadCount: number;
  pagination?: {
    page: number;
    limit: number;
    total: number;
  };
}
