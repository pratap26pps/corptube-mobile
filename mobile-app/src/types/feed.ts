import type { FeedAuthor } from "./api";

export type FeedContentType = "image" | "video" | "event";

export interface PostComment {
  _id: string;
  user: FeedAuthor | string;
  text: string;
  likedBy?: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface FeedItem {
  _id: string;
  user: FeedAuthor;
  title?: string;
  description?: string;
  imageUrl?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  price?: number;
  address?: string;
  totalLikes: number;
  totalViews: number;
  totalComments?: number;
  totalSaved?: number;
  contentType?: FeedContentType;
  likedBy?: string[];
  savedBy?: string[];
  comments?: PostComment[];
  createdAt: string;
  updatedAt: string;
}

export interface LikeResponse {
  success: boolean;
  liked: boolean;
  totalLikes: number;
  postId: string;
  likedBy?: string[];
}

export interface SaveResponse {
  success: boolean;
  totalSaved: number;
  savedBy?: string[];
}
