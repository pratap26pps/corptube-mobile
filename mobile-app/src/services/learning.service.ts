import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/constants";
import type {
  CourseProgram,
  StudentHub,
  Doubt,
  Assignment,
  Discussion,
  GamificationStats,
  QuizResult,
} from "@/types/learn";

interface ApiSuccess<T> {
  success: boolean;
  data: T;
  message?: string;
  hint?: string;
}

export async function fetchProgram(slug: string): Promise<CourseProgram> {
  const { data } = await apiClient.get<ApiSuccess<CourseProgram>>(
    API_ENDPOINTS.learning.programs,
    { params: { slug } }
  );
  if (!data.success || !data.data) throw new Error("Program not found");
  return data.data;
}

export async function fetchPrograms(params?: {
  page?: number;
  category?: string;
  level?: string;
}) {
  const { data } = await apiClient.get<
    ApiSuccess<CourseProgram[]> & { pagination?: { hasMore: boolean } }
  >(API_ENDPOINTS.learning.programs, { params });
  if (!data.success) throw new Error("Failed to load programs");
  return data;
}

export async function getCourseSlugForSkill(skillId: string) {
  const { data } = await apiClient.get<ApiSuccess<{ slug: string; _id: string }>>(
    API_ENDPOINTS.learning.programs,
    { params: { skillId } }
  );
  if (!data.success || !data.data) throw new Error("No program linked");
  return data.data;
}

export async function fetchStudentHub(slug: string): Promise<StudentHub> {
  const { data } = await apiClient.get<ApiSuccess<StudentHub>>(
    API_ENDPOINTS.learning.studio,
    { params: { slug } }
  );
  if (!data.success) throw new Error("Hub unavailable");
  return data.data;
}

export async function fetchDoubts(params: {
  courseId: string;
  lessonId?: string;
}): Promise<Doubt[]> {
  const { data } = await apiClient.get<ApiSuccess<Doubt[]>>(
    API_ENDPOINTS.learning.doubts,
    { params }
  );
  if (!data.success) throw new Error("Failed to load doubts");
  return data.data;
}

export async function askDoubt(payload: {
  courseId: string;
  lessonId?: string;
  title: string;
  body: string;
}): Promise<Doubt> {
  const { data } = await apiClient.post<ApiSuccess<Doubt>>(
    API_ENDPOINTS.learning.doubts,
    payload
  );
  if (!data.success) throw new Error("Failed to post doubt");
  return data.data;
}

export async function aiDoubtHint(payload: {
  courseId: string;
  lessonId?: string;
  title: string;
  body: string;
}): Promise<string> {
  const question = [payload.title, payload.body]
    .map((part) => part.trim())
    .filter(Boolean)
    .join("\n\n");

  if (!question) throw new Error("Enter a topic or describe your doubt first");

  const { data } = await apiClient.post<ApiSuccess<unknown> & { hint?: string }>(
    API_ENDPOINTS.learning.doubts,
    {
      action: "ai-hint",
      courseId: payload.courseId,
      lessonId: payload.lessonId,
      question,
    }
  );
  if (!data.success) throw new Error("AI hint unavailable");
  return data.hint?.trim() || "Review the lesson and try breaking the problem into smaller steps.";
}

export async function fetchAssignments(courseId: string): Promise<Assignment[]> {
  const { data } = await apiClient.get<ApiSuccess<Assignment[]>>(
    API_ENDPOINTS.learning.assignments,
    { params: { courseId, includeSubmissions: true } }
  );
  if (!data.success) throw new Error("Failed to load assignments");
  return data.data;
}

export async function fetchDiscussions(courseId: string): Promise<Discussion[]> {
  const { data } = await apiClient.get<ApiSuccess<Discussion[]>>(
    API_ENDPOINTS.learning.discussions,
    { params: { courseId } }
  );
  if (!data.success) throw new Error("Failed to load discussions");
  return data.data;
}

export async function postDiscussion(payload: {
  courseId: string;
  message: string;
  lessonId?: string;
  threadId?: string;
}): Promise<Discussion> {
  const body = payload.message.trim();
  if (!body) throw new Error("Message is required");

  const { data } = await apiClient.post<ApiSuccess<Discussion>>(
    API_ENDPOINTS.learning.discussions,
    {
      courseId: payload.courseId,
      lessonId: payload.lessonId,
      threadId: payload.threadId,
      topic: body.slice(0, 60),
      body,
    }
  );
  if (!data.success) throw new Error("Failed to post");
  return data.data;
}

export async function fetchGamification(courseId: string): Promise<GamificationStats> {
  const { data } = await apiClient.get<ApiSuccess<GamificationStats>>(
    API_ENDPOINTS.learning.gamification,
    { params: { courseId } }
  );
  if (!data.success) throw new Error("Failed to load stats");
  return data.data;
}

export async function recordDailyStreak(courseId: string): Promise<GamificationStats> {
  const { data } = await apiClient.post<ApiSuccess<GamificationStats>>(
    API_ENDPOINTS.learning.gamification,
    { action: "streak", courseId, type: "daily" }
  );
  if (!data.success) throw new Error("Streak failed");
  return data.data;
}

export async function submitQuiz(
  lessonId: string,
  answers: number[],
  timeTakenSec?: number
): Promise<QuizResult> {
  const { data } = await apiClient.post<ApiSuccess<QuizResult>>(
    API_ENDPOINTS.learning.quizzes,
    { lessonId, answers, timeTakenSec }
  );
  if (!data.success) throw new Error("Quiz failed");
  return data.data;
}

export async function fetchPracticeQuiz(courseId: string) {
  const { data } = await apiClient.get<ApiSuccess<{ questions: unknown[] }>>(
    API_ENDPOINTS.learning.practice,
    { params: { courseId, pack: "quiz" } }
  );
  if (!data.success) throw new Error("Failed to load quiz");
  return data.data;
}

export async function submitPracticeQuiz(
  courseId: string,
  answers: { questionId: string; selectedIndex: number }[]
) {
  const { data } = await apiClient.post<
    ApiSuccess<{
      score: number;
      maxScore: number;
      percent: number;
      xpEarned: number;
      passed: boolean;
      review: Array<{
        questionId: string;
        question: string;
        correct: boolean;
        lessonTitle?: string;
        options?: string[];
        correctIndex?: number;
        selectedIndex?: number;
      }>;
    }>
  >(API_ENDPOINTS.learning.practice, { courseId, answers });
  if (!data.success) throw new Error("Failed to submit quiz");
  return data.data;
}

export async function aiStudyPlan(courseId: string) {
  const { data } = await apiClient.post<ApiSuccess<unknown>>(
    API_ENDPOINTS.learning.ai,
    { action: "study-plan", courseId }
  );
  if (!data.success) throw new Error("Study plan failed");
  return data.data;
}
