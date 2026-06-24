import { ExpoConfig, ConfigContext } from "expo/config";
import fs from "fs";
import path from "path";

export default ({ config }: ConfigContext): ExpoConfig => {
  const googleServicesPath = path.join(__dirname, "google-services.json");
  const hasGoogleServices = fs.existsSync(googleServicesPath);

  return {
  ...config,
  name: "CorpTube",
  slug: "corptube-mobile",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  scheme: "corptube",
  userInterfaceStyle: "automatic",
  newArchEnabled: true,
  splash: {
    image: "./assets/splash-icon.png",
    resizeMode: "contain",
    backgroundColor: "#0A1628",
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: "in.corptube.app",
    infoPlist: {
      UIBackgroundModes: ["remote-notification"],
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: "#575FFE",
    },
    package: "in.corptube.app",
    ...(hasGoogleServices && { googleServicesFile: "./google-services.json" }),
  },
  plugins: [
    "expo-router",
    "expo-web-browser",
    "expo-asset",
    "expo-secure-store",
    "expo-video",
    [
      "expo-notifications",
      {
        icon: "./assets/notification-icon.png",
        color: "#0A66C2",
      },
    ],
    "expo-image-picker",
    "@react-native-community/datetimepicker",
    [
      "expo-av",
      {
        microphonePermission:
          "Allow CorpTube to record voice messages for chat.",
      },
    ],
    [
      "expo-media-library",
      {
        photosPermission: "Allow CorpTube to save photos and videos from chat.",
        savePhotosPermission: "Allow CorpTube to save photos and videos from chat.",
        isAccessMediaLocationEnabled: false,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    eas: {
      projectId: "6ec1b6cc-43d0-460b-a6f8-7047b39c629e",
    },
    apiUrl: process.env.EXPO_PUBLIC_API_URL,
    socketUrl: process.env.EXPO_PUBLIC_SOCKET_URL,
    googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  },
};
};
