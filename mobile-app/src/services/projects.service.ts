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

export async function toggleProjectSave(
  projectId: string,
  userId: string,
  action: "save" | "unsave"
) {
  const { data } = await apiClient.post<{ success: boolean; projects?: Project }>(
    API_ENDPOINTS.projects.detail(projectId),
    { action, userId }
  );
  if (!data.success) throw new Error(`Could not ${action} project`);
  return data.projects;
}
