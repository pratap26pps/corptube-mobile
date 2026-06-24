import { useEffect } from "react";
import { ActivityIndicator, Alert, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAppDispatch } from "@/store";
import { completeGoogleAuth } from "@/lib/googleAuthResult";
import { clearGoogleSignInLoading } from "@/hooks/useGoogleSignIn";

/** OAuth return target — opened via corptube://google-auth or exp://.../--/google-auth */
export default function GoogleAuthScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const dispatch = useAppDispatch();

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        await completeGoogleAuth(params, {
          router,
          dispatch,
          onError: (title, message) => Alert.alert(title, message),
        });
      } catch (err) {
        if (cancelled) return;
        Alert.alert(
          "Google sign-in failed",
          err instanceof Error ? err.message : "Please try again."
        );
        router.replace("/(auth)/login");
      } finally {
        if (!cancelled) clearGoogleSignInLoading();
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [dispatch, params, router]);

  return (
    <View className="flex-1 items-center justify-center bg-background">
      <ActivityIndicator size="large" color="#0A66C2" />
    </View>
  );
}
