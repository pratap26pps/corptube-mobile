import "../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import * as WebBrowser from "expo-web-browser";
import { useEffect } from "react";
import { useColorScheme } from "react-native";
import { AppProviders } from "@/components/providers/AppProviders";

WebBrowser.maybeCompleteAuthSession();
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <AppProviders>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="google-auth" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="notifications"
          options={{ presentation: "modal", headerShown: true, title: "Notifications" }}
        />
        <Stack.Screen
          name="chat/[userId]"
          options={{ headerShown: true, title: "Chat" }}
        />
        <Stack.Screen name="post/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="learn/skill/[id]" options={{ headerShown: true }} />
        <Stack.Screen name="learn/course/[slug]" options={{ headerShown: true }} />
        <Stack.Screen
          name="learn/certificates"
          options={{ headerShown: true, title: "Certificates" }}
        />
        <Stack.Screen name="profile/settings" options={{ headerShown: true }} />
        <Stack.Screen name="profile/saved" options={{ headerShown: true }} />
        <Stack.Screen name="profile/activity" options={{ headerShown: true }} />
        <Stack.Screen name="profile/coins" options={{ headerShown: true }} />
        <Stack.Screen name="profile/earnings" options={{ headerShown: true }} />
        <Stack.Screen name="profile/bank" options={{ headerShown: true, title: "Bank" }} />
        <Stack.Screen name="profile/withdrawals" options={{ headerShown: true }} />
        <Stack.Screen name="profile/uploads" options={{ headerShown: false }} />
        <Stack.Screen name="network/user/[id]" options={{ headerShown: true }} />
        <Stack.Screen name="events/[slug]" options={{ headerShown: false }} />
        <Stack.Screen
          name="events/checkin"
          options={{ headerShown: false }}
        />
        <Stack.Screen name="agenda" options={{ headerShown: false }} />
      </Stack>
    </AppProviders>
  );
}

// Deep link: corptube://resetpassword?token=...&email=...
// Maps to app/(auth)/reset-password.tsx via Expo Router file name
