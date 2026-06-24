import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";

interface MediaPickButtonProps {
  label: string;
  previewUri?: string | null;
  uploading?: boolean;
  uploadProgress?: number;
  onPress: () => void;
  aspect?: "video" | "image";
  disabled?: boolean;
}

export function MediaPickButton({
  label,
  previewUri,
  uploading,
  uploadProgress = 0,
  onPress,
  aspect = "image",
  disabled = false,
}: MediaPickButtonProps) {
  const height = aspect === "video" ? 180 : 220;
  const locked = uploading || disabled;

  return (
    <View className="mb-4">
      <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
        {label}
      </Text>
      <Pressable
        onPress={onPress}
        disabled={locked}
        className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
        style={{ height, opacity: locked && !uploading ? 0.5 : 1 }}
      >
        {previewUri ? (
          <Image source={{ uri: previewUri }} style={{ width: "100%", height: "100%" }} contentFit="cover" />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Ionicons name={aspect === "video" ? "videocam-outline" : "image-outline"} size={36} color="#94A3B8" />
            <Text className="text-slate-400 text-sm mt-2">Tap to select</Text>
          </View>
        )}
        {uploading ? (
          <View className="absolute inset-0 bg-black/40 items-center justify-center px-6">
            <ActivityIndicator color="#fff" />
            <Text className="text-white text-xs mt-2">Uploading… {uploadProgress}%</Text>
            <View className="w-full h-2 rounded-full bg-white/30 mt-3 overflow-hidden">
              <View
                className="h-full bg-brand-500"
                style={{ width: `${Math.max(uploadProgress, 4)}%` }}
              />
            </View>
          </View>
        ) : null}
      </Pressable>
      <Pressable onPress={onPress} disabled={locked} className="mt-2 self-start">
        <Text className={`font-medium text-sm ${locked ? "text-slate-400" : "text-brand-500"}`}>
          {previewUri ? "Change" : "Choose file"}
        </Text>
      </Pressable>
    </View>
  );
}
