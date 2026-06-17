import { useState } from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  ActivityIndicator,
  Alert,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { Image } from "expo-image";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEvent } from "expo";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { saveChatMedia, type SavableMediaType } from "@/utils/downloadMedia";

export interface ChatMediaViewerItem {
  uri: string;
  mediaType: SavableMediaType;
}

interface ChatMediaViewerProps {
  item: ChatMediaViewerItem | null;
  onClose: () => void;
}

function FullscreenVideo({ uri }: { uri: string }) {
  const { height } = useWindowDimensions();
  const player = useVideoPlayer(uri, (p) => {
    p.loop = false;
  });

  const { status } = useEvent(player, "statusChange", {
    status: player.status,
  });

  const isLoading = status === "loading" || status === "idle";

  return (
    <View style={{ width: "100%", height: height * 0.65 }}>
      <VideoView
        player={player}
        style={{ width: "100%", height: "100%" }}
        contentFit="contain"
        nativeControls
        allowsFullscreen
      />
      {isLoading ? (
        <View className="absolute inset-0 items-center justify-center">
          <ActivityIndicator size="large" color="#fff" />
        </View>
      ) : null}
    </View>
  );
}

export function ChatMediaViewer({ item, onClose }: ChatMediaViewerProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    if (!item || downloading) return;

    setDownloading(true);
    try {
      const result = await saveChatMedia(item.uri, item.mediaType);
      Alert.alert(
        result === "saved" ? "Saved" : "Share to save",
        result === "saved"
          ? "Media saved to your photo library."
          : "Choose Save to Photos or Files from the share menu."
      );
    } catch (err) {
      Alert.alert(
        "Download failed",
        err instanceof Error ? err.message : "Could not save this media."
      );
    } finally {
      setDownloading(false);
    }
  }

  return (
    <Modal
      visible={!!item}
      animationType="fade"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <StatusBar barStyle="light-content" />
      <View className="flex-1 bg-black">
        <View
          className="flex-row items-center justify-between px-4 pb-3"
          style={{ paddingTop: insets.top + 8 }}
        >
          <Pressable
            onPress={onClose}
            className="w-10 h-10 rounded-full bg-white/10 items-center justify-center"
            accessibilityLabel="Close"
          >
            <Ionicons name="close" size={24} color="#fff" />
          </Pressable>

          <Text className="text-white font-semibold text-base">
            {item?.mediaType === "image" ? "Photo" : "Video"}
          </Text>

          <Pressable
            onPress={handleDownload}
            disabled={downloading}
            className="min-w-10 h-10 px-3 rounded-full bg-white/10 items-center justify-center flex-row gap-1"
            accessibilityLabel="Download"
          >
            {downloading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Ionicons name="download-outline" size={20} color="#fff" />
                <Text className="text-white text-sm font-medium">Save</Text>
              </>
            )}
          </Pressable>
        </View>

        <View className="flex-1 items-center justify-center px-2">
          {item?.mediaType === "image" ? (
            <Image
              source={{ uri: item.uri }}
              style={{ width: width - 16, height: height * 0.72 }}
              contentFit="contain"
            />
          ) : item?.mediaType === "video" ? (
            <FullscreenVideo uri={item.uri} />
          ) : null}
        </View>

        <Pressable
          onPress={onClose}
          className="items-center pb-4"
          style={{ paddingBottom: Math.max(insets.bottom, 16) }}
        >
          <Text className="text-white/60 text-sm">Tap outside or close to go back</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

export function useChatMediaViewer() {
  const [item, setItem] = useState<ChatMediaViewerItem | null>(null);

  return {
    item,
    openMedia: (uri: string, mediaType: SavableMediaType) =>
      setItem({ uri, mediaType }),
    closeMedia: () => setItem(null),
  };
}
