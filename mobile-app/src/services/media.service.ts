import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/constants";
import { getAuthToken } from "@/utils/secureStorage";

export type ChatMediaType = "image" | "video" | "audio";

const MIME_BY_TYPE: Record<ChatMediaType, string> = {
  image: "image/jpeg",
  video: "video/mp4",
  audio: "audio/m4a",
};

const EXT_BY_TYPE: Record<ChatMediaType, string> = {
  image: "jpg",
  video: "mp4",
  audio: "m4a",
};

const FIELD_BY_TYPE: Record<ChatMediaType, string> = {
  image: "image",
  video: "video",
  audio: "audio",
};

export async function uploadChatMedia(
  uri: string,
  mediaType: ChatMediaType
): Promise<string> {
  const folder =
    mediaType === "image" ? "images" : mediaType === "video" ? "videos" : "chatmedia";
  return uploadMediaFile(uri, mediaType, folder);
}

export async function uploadMediaFile(
  uri: string,
  mediaType: ChatMediaType,
  folder: string,
  onProgress?: (percent: number) => void
): Promise<string> {
  const token = await getAuthToken();
  const ext = uri.split(".").pop()?.split("?")[0] ?? EXT_BY_TYPE[mediaType];
  const filename = `upload_${Date.now()}.${ext}`;
  const formData = new FormData();

  formData.append(FIELD_BY_TYPE[mediaType], {
    uri,
    name: filename,
    type: MIME_BY_TYPE[mediaType],
  } as unknown as Blob);
  formData.append("folder", folder);

  const { data } = await apiClient.post<{ success?: boolean; url?: string; message?: string }>(
    API_ENDPOINTS.media.upload,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      onUploadProgress: (event) => {
        if (onProgress && event.total) {
          onProgress(Math.round((event.loaded * 100) / event.total));
        }
      },
    }
  );

  if (!data.url) throw new Error(data.message ?? "Upload failed");
  return data.url;
}

export async function uploadImage(
  uri: string,
  folder = "images",
  onProgress?: (percent: number) => void
): Promise<string> {
  return uploadMediaFile(uri, "image", folder, onProgress);
}

export async function uploadVideo(
  uri: string,
  folder = "videos",
  onProgress?: (percent: number) => void
): Promise<string> {
  return uploadMediaFile(uri, "video", folder, onProgress);
}

export async function uploadDocument(uri: string, folder = "instructor-docs"): Promise<string> {
  const token = await getAuthToken();
  const ext = uri.split(".").pop()?.split("?")[0] ?? "pdf";
  const filename = `doc_${Date.now()}.${ext}`;
  const formData = new FormData();

  formData.append("file", {
    uri,
    name: filename,
    type: ext === "pdf" ? "application/pdf" : "application/octet-stream",
  } as unknown as Blob);
  formData.append("folder", folder);

  const { data } = await apiClient.post<{ success?: boolean; url?: string; message?: string }>(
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
