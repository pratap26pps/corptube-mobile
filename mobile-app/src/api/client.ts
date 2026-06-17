import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { getAuthToken, clearAuthToken } from "@/utils/secureStorage";

function normalizeApiUrl(raw: string): string {
  let url = raw.trim().replace(/\/+$/, "");

  // Android emulator: localhost is the emulator, not your Mac.
  if (Platform.OS === "android" && /\/\/localhost(?::|\/|$)/.test(url)) {
    url = url.replace("//localhost", "//10.0.2.2");
  }

  return url;
}

const API_URL = normalizeApiUrl(
  process.env.EXPO_PUBLIC_API_URL ??
    Constants.expoConfig?.extra?.apiUrl ??
    "http://localhost:5001"
);

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ message?: string }>) => {
    if (error.response?.status === 401) {
      await clearAuthToken();
    }
    const responseData = error.response?.data;
    const apiMessage =
      typeof responseData === "object" &&
      responseData !== null &&
      "message" in responseData
        ? String((responseData as { message?: string }).message ?? "")
        : "";

    const message =
      apiMessage ||
      (error.response?.status === 404
        ? "Video playback is not available on this server yet. Deploy the latest backend or reload the course."
        : error.code === "ECONNABORTED"
          ? "Request timed out. If using Render free tier, wait a moment and try again."
          : !error.response
            ? `Cannot reach API at ${API_URL}. Start the backend or set EXPO_PUBLIC_API_URL in .env`
            : error.message) ||
      "Something went wrong";
    return Promise.reject(new Error(message));
  }
);

export function getSocketUrl(): string {
  const raw =
    process.env.EXPO_PUBLIC_SOCKET_URL ??
    Constants.expoConfig?.extra?.socketUrl ??
    API_URL;
  return normalizeApiUrl(raw);
}
