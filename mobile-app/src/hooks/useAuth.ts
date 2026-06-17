import { useCallback } from "react";
import { useRouter } from "expo-router";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  clearAuth,
  fetchCurrentUser,
  loginUser,
  logoutUser,
} from "@/store/slices/authSlice";
import { getAuthToken } from "@/utils/secureStorage";

export function useAuth() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const auth = useAppSelector((s) => s.auth);

  const restoreSession = useCallback(async () => {
    const token = await getAuthToken();
    if (!token) return false;
    const result = await dispatch(fetchCurrentUser());
    return fetchCurrentUser.fulfilled.match(result);
  }, [dispatch]);

  const signIn = useCallback(
    async (userId: string, password: string) => {
      const result = await dispatch(loginUser({ userId, password }));
      return loginUser.fulfilled.match(result);
    },
    [dispatch]
  );

  const signOut = useCallback(async () => {
    await dispatch(logoutUser());
    dispatch(clearAuth());
    router.replace("/(auth)/login");
  }, [dispatch, router]);

  return {
    user: auth.user,
    isAuthenticated: auth.isAuthenticated,
    isLoading: auth.isLoading,
    error: auth.error,
    fieldErrors: auth.fieldErrors,
    restoreSession,
    signIn,
    signOut,
  };
}
