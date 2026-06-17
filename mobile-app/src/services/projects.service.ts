import { apiClient } from "@/api/client";
import { API_ENDPOINTS, PAGINATION } from "@/constants";
import type { PaginatedResponse, Project } from "@/types/api";

interface ProjectsListResponse {
  success: boolean;
  projects?: Project[];
  pagination?: PaginatedResponse<Project>["pagination"];
}

export async function fetchProjects(
  page = 1,
  limit: number = PAGINATION.DEFAULT_LIMIT,
  q?: string
): Promise<PaginatedResponse<Project>> {
  const { data } = await apiClient.get<ProjectsListResponse>(
    API_ENDPOINTS.projects.list,
    { params: { page, limit, ...(q ? { q } : {}) } }
  );
  return {
    success: data.success,
    data: data.projects ?? [],
    pagination: data.pagination ?? {
      page,
      limit,
      total: data.projects?.length ?? 0,
      totalPages: 1,
      hasMore: false,
    },
  };
}
