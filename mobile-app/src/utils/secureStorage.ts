import * as SecureStore from "expo-secure-store";
import { STORAGE_KEYS } from "@/constants";

export async function getAuthToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(STORAGE_KEYS.AUTH_TOKEN);
  } catch {
    return null;
  }
}

export async function setAuthToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(STORAGE_KEYS.AUTH_TOKEN, token);
}

export async function clearAuthToken(): Promise<void> {
  await SecureStore.deleteItemAsync(STORAGE_KEYS.AUTH_TOKEN);
}

export async function getPendingSignup<T>(): Promise<T | null> {
  try {
    const raw = await SecureStore.getItemAsync(STORAGE_KEYS.PENDING_SIGNUP);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function setPendingSignup<T>(data: T): Promise<void> {
  await SecureStore.setItemAsync(
    STORAGE_KEYS.PENDING_SIGNUP,
    JSON.stringify(data)
  );
}

export async function clearPendingSignup(): Promise<void> {
  await SecureStore.deleteItemAsync(STORAGE_KEYS.PENDING_SIGNUP);
}
