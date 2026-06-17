import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/constants";
import type {
  CourseProgram,
  Enrollment,
  StudentDashboard,
} from "@/types/learn";

interface ApiSuccess<T> {
  success: boolean;
  data: T;
  message?: string;
}

export async function fetchCourses(params?: {
  page?: number;
  limit?: number;
  q?: string;
}) {
  const { data } = await apiClient.get<
    ApiSuccess<CourseProgram[]> & { pagination?: { hasMore: boolean } }
  >(API_ENDPOINTS.lms.courses, { params });
  if (!data.success) throw new Error("Failed to load courses");
  return data;
}

export async function fetchCourseBySlug(slug: string): Promise<CourseProgram> {
  const { data } = await apiClient.get<ApiSuccess<CourseProgram>>(
    API_ENDPOINTS.lms.courses,
    { params: { slug } }
  );
  if (!data.success || !data.data) throw new Error("Course not found");
  return data.data;
}

export async function enrollInCourse(payload: {
  courseId?: string;
  slug?: string;
  paymentMethod?: string;
}): Promise<Enrollment> {
  const { data } = await apiClient.post<ApiSuccess<Enrollment>>(
    API_ENDPOINTS.lms.enrollments,
    { paymentMethod: "free", ...payload }
  );
  if (!data.success) throw new Error(data.message ?? "Enrollment failed");
  return data.data;
}

export async function completeLesson(payload: {
  courseId?: string;
  slug?: string;
  lessonId: string;
}): Promise<Enrollment> {
  const { data } = await apiClient.post<ApiSuccess<Enrollment>>(
    API_ENDPOINTS.lms.enrollments,
    { action: "complete-lesson", ...payload }
  );
  if (!data.success) throw new Error("Failed to update progress");
  return data.data;
}

export async function fetchStudentDashboard(): Promise<StudentDashboard> {
  const { data } = await apiClient.get<ApiSuccess<StudentDashboard>>(
    API_ENDPOINTS.lms.dashboard,
    { params: { role: "student" } }
  );
  if (!data.success) throw new Error("Dashboard failed");
  return data.data;
}

export async function askLessonTutor(payload: {
  lessonId: string;
  message: string;
  courseSlug?: string;
}) {
  const { data } = await apiClient.post<ApiSuccess<{ reply: string }>>(
    API_ENDPOINTS.lms.tutor,
    payload
  );
  if (!data.success) throw new Error("Tutor unavailable");
  return data.data;
}

export type LessonPlayback = {
  playbackType: "stream" | "youtube";
  playbackUrl?: string;
  embedUrl?: string;
  expiresIn?: number;
};

function isYoutubeUrl(url = "") {
  return /youtube\.com|youtu\.be/i.test(url);
}

function toYoutubeEmbedUrl(url = "") {
  if (!url) return "";
  if (url.includes("embed/")) return url.split("?")[0];
  const watchMatch = url.match(/[?&]v=([^&]+)/);
  if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}`;
  const shortMatch = url.match(/youtu\.be\/([^?&]+)/);
  if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}`;
  return url;
}

export function resolveDirectVideoPlayback(videoUrl: string): LessonPlayback {
  const source = videoUrl.trim();
  if (!source) throw new Error("Video unavailable");

  if (isYoutubeUrl(source)) {
    return { playbackType: "youtube", embedUrl: toYoutubeEmbedUrl(source) };
  }

  return { playbackType: "stream", playbackUrl: source };
}

async function fetchLessonPlaybackViaPost(lessonId: string) {
  const { data } = await apiClient.post<ApiSuccess<LessonPlayback>>(
    API_ENDPOINTS.lms.enrollments,
    { action: "lesson-video", lessonId }
  );
  if (!data.success || !data.data) {
    throw new Error(data.message ?? "Cannot load lesson video");
  }
  return data.data;
}

export async function fetchLessonPlayback(
  lessonId: string,
  fallbackVideoUrl?: string
) {
  try {
    const { data } = await apiClient.get<ApiSuccess<LessonPlayback>>(
      API_ENDPOINTS.lms.lessonVideo(lessonId)
    );
    if (!data.success || !data.data) {
      throw new Error(data.message ?? "Cannot load lesson video");
    }
    return data.data;
  } catch (primaryErr) {
    try {
      return await fetchLessonPlaybackViaPost(lessonId);
    } catch {
      if (fallbackVideoUrl?.trim()) {
        return resolveDirectVideoPlayback(fallbackVideoUrl);
      }
      throw primaryErr;
    }
  }
}

export async function fetchMyCertificates() {
  const { data } = await apiClient.get<ApiSuccess<unknown[]>>(
    API_ENDPOINTS.lms.certificates
  );
  if (!data.success) throw new Error("Failed to load certificates");
  return data.data;
}
