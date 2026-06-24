import type { FeedAuthor } from "./api";
import type { Skill } from "./api";

export interface Lesson {
  _id: string;
  title: string;
  description?: string;
  videoUrl?: string;
  duration?: number;
  order?: number;
  isPreview?: boolean;
  hasVideo?: boolean;
  locked?: boolean;
}

export interface CourseSection {
  _id: string;
  title: string;
  order?: number;
  lessons: Lesson[];
}

export interface Enrollment {
  _id: string;
  userId: string;
  courseId: string;
  progress?: number;
  progressPercent?: number;
  completedLessons?: string[];
  paymentMethod?: string;
  enrolledAt?: string;
  status?: string;
}

export function getEnrollmentProgress(enrollment?: Enrollment | null): number {
  return Math.round(enrollment?.progressPercent ?? enrollment?.progress ?? 0);
}

export interface CourseProgram {
  _id: string;
  slug: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  price?: number;
  isPaid?: boolean;
  category?: string;
  level?: string;
  instructorId?: FeedAuthor;
  skillId?: string;
  averageRating?: number;
  rating?: number;
  reviewCount?: number;
  curriculum?: CourseSection[];
  enrollment?: Enrollment | null;
  isInstructor?: boolean;
  liveClasses?: LiveClass[];
  totalLessons?: number;
  totalEnrollments?: number;
}

export interface StudentHub {
  liveClasses?: LiveClass[];
  doubts?: Doubt[];
  assignments?: Assignment[];
  discussions?: Discussion[];
  gamification?: GamificationStats;
}

export interface LiveClass {
  _id: string;
  title: string;
  scheduledAt: string;
  status?: "scheduled" | "live" | "ended";
  joinUrl?: string;
}

export interface Doubt {
  _id: string;
  title: string;
  body: string;
  status?: "open" | "answered";
  answers?: { body: string; createdAt: string }[];
  createdAt: string;
}

export interface Assignment {
  _id: string;
  title: string;
  description?: string;
  dueDate?: string;
  submission?: { status: string; grade?: number };
}

export interface Discussion {
  _id: string;
  topic?: string;
  body?: string;
  message?: string;
  authorId?: FeedAuthor;
  userId?: FeedAuthor;
  createdAt: string;
}

export interface GamificationStats {
  streak?: number;
  longestStreak?: number;
  xp?: number;
  badges?: string[];
}

export interface QuizQuestion {
  _id: string;
  question: string;
  options: string[];
  correctIndex?: number;
}

export interface QuizResult {
  score: number;
  total: number;
  passed: boolean;
}

export interface StudentDashboard {
  enrollments?: {
    course: CourseProgram;
    enrollment: Enrollment;
  }[];
  certificates?: { verifyCode: string; courseTitle: string }[];
  streak?: number;
}

export interface TutorResponse {
  reply: string;
}

export type { Skill };
