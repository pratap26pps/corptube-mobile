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
  playbackType: "secure-stream" | "stream" | "youtube";
  lessonId?: string;
  playbackUrl?: string;
  embedUrl?: string;
  expiresIn?: number;
};

async function fetchLessonPlaybackViaPost(lessonId: string) {
  const { data } = await apiClient.post<ApiSuccess<LessonPlayback>>(
    API_ENDPOINTS.lms.enrollments,
    { action: "lesson-video", lessonId }
  );
  if (!data.success || !data.data) {
    throw new Error(data.message ?? "Cannot load lesson video");
  }
  return resolvePlaybackUrl(data.data);
}

function resolvePlaybackUrl(playback: LessonPlayback): LessonPlayback {
  const base = String(apiClient.defaults.baseURL || "").replace(/\/+$/, "");

  if (playback.playbackType === "secure-stream" && playback.lessonId) {
    return {
      ...playback,
      playbackUrl: `${base}/api/lms/lessons/${playback.lessonId}/stream`,
    };
  }

  if (playback.playbackType === "stream" && playback.playbackUrl?.startsWith("/")) {
    return { ...playback, playbackUrl: `${base}${playback.playbackUrl}` };
  }

  return playback;
}

export async function fetchLessonPlayback(lessonId: string) {
  try {
    const { data } = await apiClient.get<ApiSuccess<LessonPlayback>>(
      API_ENDPOINTS.lms.lessonVideo(lessonId)
    );
    if (!data.success || !data.data) {
      throw new Error(data.message ?? "Cannot load lesson video");
    }
    return resolvePlaybackUrl(data.data);
  } catch (primaryErr) {
    return fetchLessonPlaybackViaPost(lessonId);
  }
}

export async function fetchMyCertificates() {
  const { data } = await apiClient.get<ApiSuccess<unknown[]>>(
    API_ENDPOINTS.lms.certificates
  );
  if (!data.success) throw new Error("Failed to load certificates");
  return data.data;
}
