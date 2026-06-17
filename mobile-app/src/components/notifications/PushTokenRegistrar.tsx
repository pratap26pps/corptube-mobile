import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { savePushToken } from "@/services/notifications.service";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function registerForPushNotifications(): Promise<string | null> {
  if (Platform.OS === "web") return null;

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;

  if (existing !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") return null;

  try {
    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      Constants.easConfig?.projectId;

    if (projectId && projectId !== "YOUR_EAS_PROJECT_ID") {
      const expoToken = await Notifications.getExpoPushTokenAsync({ projectId });
      return expoToken.data;
    }

    const deviceToken = await Notifications.getDevicePushTokenAsync();
    return typeof deviceToken.data === "string" ? deviceToken.data : null;
  } catch {
    return null;
  }
}

interface PushTokenRegistrarProps {
  enabled: boolean;
}

/** Dev/production build only — dynamically imported, never loaded in Expo Go. */
export function PushTokenRegistrar({ enabled }: PushTokenRegistrarProps) {
  const registeredRef = useRef(false);

  useEffect(() => {
    if (!enabled || registeredRef.current) return;

    registerForPushNotifications()
      .then((token) => {
        if (!token) return;
        registeredRef.current = true;
        return savePushToken(token);
      })
      .catch(() => {
        // Missing EAS project or push unavailable — non-fatal
      });
  }, [enabled]);

  return null;
}
