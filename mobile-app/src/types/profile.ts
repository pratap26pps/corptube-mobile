import type { AccountType } from "@/constants";
import type { FeedPost, Project, Skill } from "./api";

export interface ProfileUser {
  _id: string;
  id?: string;
  userId: string;
  fullName: string;
  email?: string;
  accountType?: AccountType;
  profilePhoto?: string;
  portfolio?: string;
  referralCode?: string;
  totalcoins?: number;
  totalCoins?: number;
  supporters?: string[];
  supporting?: string[];
  followerCount?: number;
  followingCount?: number;
}

export interface ActivityDay {
  date: string;
  activeSeconds: number;
  formatted: string;
  sessionCount?: number;
}

export interface ActivitySummary {
  daily: ActivityDay[];
  today?: { formatted: string; activeSeconds?: number };
  totalFormatted?: string;
  streakDays?: number;
  isPublicPreview?: boolean;
}

export interface ActivityHistoryItem {
  date: string;
  activeSeconds: number;
  formatted?: string;
  sessionCount?: number;
}

export interface SavedItemsPayload {
  posts: FeedPost[];
  events: FeedPost[];
  videos: FeedPost[];
  skills: Skill[];
  projects: Project[];
}
