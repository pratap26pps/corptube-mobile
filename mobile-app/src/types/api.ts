import type { AccountType } from "@/constants";

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationMeta;
  cached?: boolean;
}

export interface AuthUser {
  id: string;
  _id: string;
  userId: string;
  fullName: string;
  email: string;
  accountType: AccountType;
  profilePhoto?: string;
  portfolio?: string;
  referralCode?: string;
  totalCoins?: number;
  totalcoins?: number;
  supporters?: string[];
  supporting?: string[];
}

export interface LoginResponse {
  success: boolean;
  data?: AuthUser;
  token?: string;
  message?: string;
}

export interface FeedAuthor {
  _id: string;
  userId: string;
  fullName: string;
  email?: string;
  profilePhoto?: string;
  accountType?: AccountType;
  instructorRatingAvg?: number;
  instructorReviewCount?: number;
  instructorBadge?: "top" | "strong" | "rising" | null;
}

export interface FeedPost {
  _id: string;
  user: FeedAuthor;
  title?: string;
  description?: string;
  imageUrl?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  price?: number;
  totalLikes: number;
  totalViews: number;
  totalComments: number;
  contentType?: "post" | "video" | "event";
  createdAt: string;
  updatedAt: string;
}

export interface Skill {
  _id: string;
  topic: string;
  heading: string;
  description: string;
  price: string;
  skillsImage?: string;
  user: FeedAuthor;
  totalLikes: number;
  totalViews: number;
  courseSlug?: string;
  averageRating?: number;
  reviewCount?: number;
}

export interface SkillReview {
  _id: string;
  skillId: string;
  userId: string;
  rating: number;
  text?: string;
  isVerifiedEnrollment?: boolean;
  createdAt?: string;
  user?: FeedAuthor;
}

export interface Project {
  _id: string;
  topic: string;
  heading: string;
  description: string;
  projectsImage?: string;
  user: FeedAuthor;
  totalLikes: number;
  totalViews: number;
}

export interface Notification {
  _id: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export interface ChatMessage {
  _id: string;
  sender: string;
  recipient: string;
  text: string;
  createdAt: string;
  read?: boolean;
  edited?: boolean;
}
