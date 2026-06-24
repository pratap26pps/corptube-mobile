import type { Router } from "expo-router";
import type { AppDispatch } from "@/store";
import { setUser } from "@/store/slices/authSlice";
import { fetchMe } from "@/services/auth.service";
import { setAuthToken } from "@/utils/secureStorage";

type ParamValue = string | string[] | undefined;

function readParam(params: Record<string, ParamValue>, key: string) {
  const value = params[key];
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function parseGoogleAuthParams(params: Record<string, ParamValue>) {
  return {
    error: readParam(params, "error"),
    token: readParam(params, "token"),
    needsSignup: readParam(params, "needsSignup") === "1",
    email: readParam(params, "email"),
    name: readParam(params, "name"),
    picture: readParam(params, "picture"),
  };
}

export async function completeGoogleAuth(
  params: Record<string, ParamValue>,
  {
    router,
    dispatch,
    onError,
  }: {
    router: Router;
    dispatch: AppDispatch;
    onError: (title: string, message: string) => void;
  }
) {
  const auth = parseGoogleAuthParams(params);

  if (auth.error) {
    onError(
      "Google sign-in failed",
      auth.error === "access_denied" ? "Sign-in was cancelled." : "Please try again."
    );
    router.replace("/(auth)/login");
    return;
  }

  if (auth.needsSignup) {
    router.replace({
      pathname: "/(auth)/google-signup" as "/(auth)/login",
      params: {
        email: auth.email,
        name: auth.name,
        picture: auth.picture,
      },
    });
    return;
  }

  if (!auth.token) {
    onError("Google sign-in failed", "Missing login token.");
    router.replace("/(auth)/login");
    return;
  }

  await setAuthToken(auth.token);
  const user = await fetchMe();
  dispatch(setUser(user));
  router.replace("/(tabs)/home");
}
