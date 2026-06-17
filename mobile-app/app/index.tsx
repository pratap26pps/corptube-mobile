import { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useAppSelector } from "@/store";
import { useAuth } from "@/hooks/useAuth";
import { getAuthToken } from "@/utils/secureStorage";

const logo = require("../assets/corptube-logo-mark.png");
export default function SplashScreen() {
  const router = useRouter();
  const { isOnboarded } = useAppSelector((s) => s.ui);
  const { restoreSession } = useAuth();

  useEffect(() => {
    async function bootstrap() {
      const token = await getAuthToken();
      if (!token) {
        router.replace(isOnboarded ? "/(auth)/login" : "/(auth)/onboarding");
        return;
      }

      const ok = await restoreSession();
      router.replace(ok ? "/(tabs)/home" : "/(auth)/login");
    }
    bootstrap();
  }, [router, isOnboarded, restoreSession]);

  return (
    <View className="flex-1 items-center justify-center bg-brand-900">
      <Image
        source={logo}
        style={{ width: 120, height: 120 }}
        contentFit="contain"
        accessibilityLabel="CorpTube"
      />
      <ActivityIndicator size="large" color="#3B9EFF" style={{ marginTop: 32 }} />
    </View>
  );
}
