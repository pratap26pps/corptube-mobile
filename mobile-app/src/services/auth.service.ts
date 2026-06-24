import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/constants";
import type {
  AuthResponse,
  GoogleSignupPayload,
  GoogleSignupProfile,
  SignupPayload,
} from "@/types/auth";
import type { AuthUser } from "@/types/api";
import {
  clearAuthToken,
  clearPendingSignup,
  setAuthToken,
  setPendingSignup,
} from "@/utils/secureStorage";

export async function login(credentials: {
  userId: string;
  password: string;
}): Promise<AuthUser> {
  const { data } = await apiClient.post<AuthResponse>(
    API_ENDPOINTS.auth.login,
    credentials
  );
  if (!data.success || !data.data) {
    throw new Error(data.message ?? "Login failed");
  }
  if (data.token) await setAuthToken(data.token);
  return data.data;
}

export async function sendSignupOtp(payload: SignupPayload): Promise<void> {
  const { data } = await apiClient.post<AuthResponse>(
    API_ENDPOINTS.auth.signup,
    payload
  );
  if (!data.success) {
    throw new Error(data.message ?? "Registration failed");
  }
  await setPendingSignup(payload);
}

export async function verifySignupOtp(
  payload: SignupPayload & { code: string }
): Promise<AuthUser> {
  const { data } = await apiClient.post<AuthResponse>(
    API_ENDPOINTS.auth.signup,
    payload
  );
  if (!data.success || !data.data) {
    throw new Error(data.message ?? "Invalid OTP");
  }
  if (data.token) await setAuthToken(data.token);
  await clearPendingSignup();
  return data.data;
}

export async function resendSignupOtp(
  payload: SignupPayload
): Promise<void> {
  const { code: _code, ...withoutCode } = payload;
  await sendSignupOtp(withoutCode);
}

export async function fetchMe(): Promise<AuthUser> {
  const { data } = await apiClient.get<{ success: boolean; data: AuthUser }>(
    API_ENDPOINTS.auth.me
  );
  if (!data.success || !data.data) {
    throw new Error("Not authenticated");
  }
  return data.data;
}

export async function logout(): Promise<void> {
  try {
    await apiClient.post(API_ENDPOINTS.auth.logout);
  } finally {
    await clearAuthToken();
  }
}

export async function requestPasswordReset(email: string): Promise<void> {
  const { data } = await apiClient.post<AuthResponse>(
    API_ENDPOINTS.auth.resetToken,
    { email }
  );
  if (!data.success) {
    throw new Error(data.message ?? "Failed to send reset link");
  }
}

export async function resetPassword(payload: {
  token: string;
  email: string;
  password: string;
}): Promise<void> {
  const { data } = await apiClient.post<AuthResponse>(
    API_ENDPOINTS.auth.resetPassword,
    payload
  );
  if (!data.success) {
    throw new Error(data.message ?? "Failed to reset password");
  }
}

export async function googleMobileSignIn(idToken: string): Promise<{
  user?: AuthUser;
  needsSignup?: boolean;
  profile?: GoogleSignupProfile;
}> {
  const { data } = await apiClient.post<AuthResponse>(
    API_ENDPOINTS.auth.googleMobile,
    { idToken }
  );

  if (!data.success) {
    throw new Error(data.message ?? "Google sign-in failed");
  }

  if (data.needsSignup && data.profile) {
    return { needsSignup: true, profile: data.profile };
  }

  if (!data.data) {
    throw new Error("Google sign-in failed");
  }

  if (data.token) await setAuthToken(data.token);
  return { user: data.data };
}

export async function completeGoogleSignup(
  payload: GoogleSignupPayload
): Promise<AuthUser> {
  const { data } = await apiClient.post<AuthResponse>(
    API_ENDPOINTS.auth.googleAuth,
    {
      name: payload.name,
      email: payload.email,
      picture: payload.picture ?? "",
      accountType: payload.accountType,
      referralCode: payload.referralCode ?? "",
      userId: payload.userId,
    }
  );

  if (!data.success || !data.data) {
    throw new Error(
      data.message ?? data.error ?? "Google signup failed"
    );
  }

  if (data.token) await setAuthToken(data.token);
  return data.data;
}
