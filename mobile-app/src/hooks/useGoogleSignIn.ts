import { useCallback, useState } from "react";
import { Alert, Platform } from "react-native";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { useAppDispatch } from "@/store";
import { completeGoogleAuth } from "@/lib/googleAuthResult";

const GOOGLE_AUTH_RETURN_PATH = "/google-auth";

function normalizeApiUrl(raw: string): string {
  let url = raw.trim().replace(/\/+$/, "");
  if (Platform.OS === "android" && /\/\/localhost(?::|\/|$)/.test(url)) {
    url = url.replace("//localhost", "//10.0.2.2");
  }
  return url;
}

function getApiBaseUrl() {
  const raw =
    process.env.EXPO_PUBLIC_API_URL ??
    Constants.expoConfig?.extra?.apiUrl ??
    "http://localhost:5001";
  return normalizeApiUrl(raw);
}

export function getGoogleAuthReturnUrl() {
  return Linking.createURL(GOOGLE_AUTH_RETURN_PATH);
}

function paramsFromReturnUrl(url: string): Record<string, string | undefined> {
  const { queryParams } = Linking.parse(url);
  if (!queryParams) return {};

  const params: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(queryParams)) {
    if (value == null) {
      params[key] = undefined;
    } else if (Array.isArray(value)) {
      params[key] = value[0];
    } else {
      params[key] = value;
    }
  }
  return params;
}

/** Kept for google-auth deep-link screen compatibility. */
export function clearGoogleSignInLoading() {}

export function useGoogleSignIn() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const apiBaseUrl = getApiBaseUrl();

  const signInWithGoogle = useCallback(async () => {
    if (!apiBaseUrl) {
      Alert.alert("Configuration error", "EXPO_PUBLIC_API_URL is not set.");
      return;
    }

    const returnTo = getGoogleAuthReturnUrl();
    const startUrl = `${apiBaseUrl}/api/auth/google?returnTo=${encodeURIComponent(returnTo)}`;

    setLoading(true);
    try {
      // ASWebAuthenticationSession / Chrome Custom Tabs — Google blocks plain Linking WebViews.
      const result = await WebBrowser.openAuthSessionAsync(startUrl, returnTo);

      if (result.type === "success" && result.url) {
        await completeGoogleAuth(paramsFromReturnUrl(result.url), {
          router,
          dispatch,
          onError: (title, message) => Alert.alert(title, message),
        });
      }
    } catch (err) {
      Alert.alert(
        "Google sign-in failed",
        err instanceof Error ? err.message : "Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl, dispatch, router]);

  return {
    signInWithGoogle,
    loading,
    isConfigured: Boolean(apiBaseUrl),
  };
}
