import { apiClient } from "@/api/client";
import { API_ENDPOINTS, PAGINATION } from "@/constants";
import type { AuthUser, PaginatedResponse } from "@/types/api";
import type { ProfileUser } from "@/types/profile";
import { getAuthToken } from "@/utils/secureStorage";

export async function fetchUserById(id: string): Promise<ProfileUser> {
  const { data } = await apiClient.get<{ success: boolean; user: ProfileUser }>(
    API_ENDPOINTS.auth.userById(id)
  );
  if (!data.success || !data.user) throw new Error("User not found");
  return data.user;
}

export async function fetchAllUsers(params?: {
  page?: number;
  limit?: number;
  q?: string;
  accountType?: string;
}) {
  const { data } = await apiClient.get<
    PaginatedResponse<ProfileUser> & { success: boolean }
  >(API_ENDPOINTS.auth.allUsers, { params });
  if (!data.success) throw new Error("Failed to load users");
  return data;
}

export async function updateProfile(payload: {
  fullName?: string;
  profilePhoto?: string;
  portfolio?: string;
}): Promise<AuthUser> {
  const { data } = await apiClient.patch<{
    success: boolean;
    user: AuthUser;
    message?: string;
  }>(API_ENDPOINTS.auth.updateProfile, payload);
  if (!data.success || !data.user) {
    throw new Error(data.message ?? "Failed to update profile");
  }
  return data.user;
}

export async function updatePassword(payload: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<void> {
  const { data } = await apiClient.put<{ message?: string }>(
    API_ENDPOINTS.auth.updatePassword,
    payload
  );
  if (!data) throw new Error("Failed to update password");
}

export async function toggleSupport(
  supporterId: string,
  supportedUserId: string
): Promise<{ following: boolean; message: string }> {
  const { data } = await apiClient.post<{
    success: boolean;
    following: boolean;
    message: string;
  }>(API_ENDPOINTS.support, { supporterId, supportedUserId });
  if (!data.success) throw new Error("Support action failed");
  return { following: data.following, message: data.message };
}

export async function uploadProfileImage(uri: string): Promise<string> {
  const token = await getAuthToken();
  const formData = new FormData();
  const filename = uri.split("/").pop() ?? "photo.jpg";
  formData.append("image", {
    uri,
    name: filename,
    type: "image/jpeg",
  } as unknown as Blob);
  formData.append("folder", "images");

  const { data } = await apiClient.post<{ url?: string; message?: string }>(
    API_ENDPOINTS.media.upload,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  );
  if (!data.url) throw new Error(data.message ?? "Upload failed");
  return data.url;
}
