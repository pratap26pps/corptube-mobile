import { apiClient } from "@/api/client";
import { API_ENDPOINTS, PAGINATION } from "@/constants";
import type { PaginatedResponse, Skill, SkillReview, FeedAuthor } from "@/types/api";

export async function fetchSkillById(id: string): Promise<Skill> {
  const { data } = await apiClient.get<{ success: boolean; skill: Skill }>(
    API_ENDPOINTS.skills.detail(id)
  );
  if (!data.success || !data.skill) throw new Error("Skill not found");
  return data.skill;
}

export interface SkillReviewsPayload {
  reviews: SkillReview[];
  total: number;
  page: number;
  limit: number;
  averageRating: number;
  reviewCount: number;
  instructor?: FeedAuthor | null;
  myReview?: SkillReview | null;
}

export async function fetchSkillReviews(
  skillId: string,
  page = 1,
  limit = 20
): Promise<SkillReviewsPayload> {
  const { data } = await apiClient.get<{ success: boolean } & SkillReviewsPayload>(
    API_ENDPOINTS.skills.reviews(skillId),
    { params: { page, limit } }
  );
  if (!data.success) throw new Error("Could not load reviews");
  return {
    reviews: data.reviews ?? [],
    total: data.total ?? 0,
    page: data.page ?? page,
    limit: data.limit ?? limit,
    averageRating: data.averageRating ?? 0,
    reviewCount: data.reviewCount ?? 0,
    instructor: data.instructor ?? null,
    myReview: data.myReview ?? null,
  };
}

export async function submitSkillReview(
  skillId: string,
  payload: { rating: number; text?: string }
) {
  const { data } = await apiClient.post<{
    success: boolean;
    review: SkillReview;
    averageRating: number;
    reviewCount: number;
  }>(API_ENDPOINTS.skills.reviews(skillId), payload);
  if (!data.success) throw new Error("Could not submit review");
  return data;
}

export async function deleteSkillReview(skillId: string) {
  const { data } = await apiClient.delete<{
    success: boolean;
    averageRating: number;
    reviewCount: number;
  }>(API_ENDPOINTS.skills.reviews(skillId));
  if (!data.success) throw new Error("Could not delete review");
  return data;
}

interface SkillsListResponse {
  success: boolean;
  skills?: Skill[];
  pagination?: PaginatedResponse<Skill>["pagination"];
}

export async function fetchSkills(
  page = 1,
  limit: number = PAGINATION.DEFAULT_LIMIT,
  q?: string
): Promise<PaginatedResponse<Skill>> {
  const { data } = await apiClient.get<SkillsListResponse>(
    API_ENDPOINTS.skills.list,
    { params: { page, limit, ...(q ? { q } : {}) } }
  );
  return {
    success: data.success,
    data: data.skills ?? [],
    pagination: data.pagination ?? {
      page,
      limit,
      total: data.skills?.length ?? 0,
      totalPages: 1,
      hasMore: false,
    },
  };
}

export async function toggleSkillSave(skillId: string, userId: string, action: "save" | "unsave") {
  const { data } = await apiClient.post<{ success: boolean; skill?: Skill }>(
    API_ENDPOINTS.skills.detail(skillId),
    { action, userId }
  );
  if (!data.success) throw new Error(`Could not ${action} skill`);
  return data.skill;
}
