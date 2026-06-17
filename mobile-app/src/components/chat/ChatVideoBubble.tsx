import { View, ActivityIndicator, Pressable } from "react-native";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEvent } from "expo";
import { Ionicons } from "@expo/vector-icons";

interface ChatVideoBubbleProps {
  uri: string;
  compact?: boolean;
  onExpand?: () => void;
}

export function ChatVideoBubble({
  uri,
  compact = true,
  onExpand,
}: ChatVideoBubbleProps) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = false;
  });

  const { status } = useEvent(player, "statusChange", {
    status: player.status,
  });

  const isLoading = status === "loading" || status === "idle";

  const dimensions = compact
    ? { width: 220 as const, height: 150 as const }
    : { width: "100%" as const, height: "100%" as const };

  return (
    <View
      style={{
        ...dimensions,
        borderRadius: compact ? 8 : 0,
        overflow: "hidden",
        marginBottom: compact ? 4 : 0,
        backgroundColor: "#0f172a",
      }}
    >
      <VideoView
        player={player}
        style={{ width: "100%", height: "100%" }}
        contentFit={compact ? "cover" : "contain"}
        nativeControls
        allowsFullscreen={!compact}
      />
      {isLoading ? (
        <View
          pointerEvents="none"
          className="absolute inset-0 items-center justify-center"
        >
          <ActivityIndicator size="small" color="#3B9EFF" />
        </View>
      ) : null}
      {compact && onExpand ? (
        <Pressable
          onPress={onExpand}
          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 items-center justify-center"
          accessibilityLabel="Open video in full screen"
        >
          <Ionicons name="expand-outline" size={18} color="#fff" />
        </Pressable>
      ) : null}
    </View>
  );
}
