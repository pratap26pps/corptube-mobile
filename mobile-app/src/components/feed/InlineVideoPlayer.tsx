import { useEffect, useRef } from "react";
import { View, ActivityIndicator } from "react-native";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEvent, useEventListener } from "expo";
import { LESSON_VIDEO_COMPLETE_RATIO } from "@/constants/learn";

interface InlineVideoPlayerProps {
  uri: string | { uri: string; headers?: Record<string, string> };
  height?: number;
  allowsPictureInPicture?: boolean;
  onWatchThresholdReached?: () => void;
  watchThresholdDisabled?: boolean;
}

export function InlineVideoPlayer({
  uri,
  height = 280,
  allowsPictureInPicture = true,
  onWatchThresholdReached,
  watchThresholdDisabled = false,
}: InlineVideoPlayerProps) {
  const firedRef = useRef(false);
  const source =
    typeof uri === "string"
      ? uri
      : uri.headers
        ? { uri: uri.uri, headers: uri.headers }
        : uri.uri;

  useEffect(() => {
    firedRef.current = false;
  }, [typeof uri === "string" ? uri : uri.uri]);

  const player = useVideoPlayer(source, (p) => {
    p.loop = false;
    p.timeUpdateEventInterval = 1;
  });

  const { status } = useEvent(player, "statusChange", {
    status: player.status,
  });

  useEventListener(player, "timeUpdate", (payload) => {
    if (firedRef.current || watchThresholdDisabled || !onWatchThresholdReached) return;
    const duration = player.duration;
    if (!duration || duration <= 0) return;
    if (payload.currentTime / duration >= LESSON_VIDEO_COMPLETE_RATIO) {
      firedRef.current = true;
      onWatchThresholdReached();
    }
  });

  useEventListener(player, "playToEnd", () => {
    if (firedRef.current || watchThresholdDisabled || !onWatchThresholdReached) return;
    firedRef.current = true;
    onWatchThresholdReached();
  });

  const isLoading = status === "loading" || status === "idle";

  return (
    <View style={{ width: "100%", height, backgroundColor: "#0f172a" }}>
      <VideoView
        player={player}
        style={{ width: "100%", height: "100%" }}
        contentFit="contain"
        nativeControls
        allowsFullscreen
        allowsPictureInPicture={allowsPictureInPicture}
      />
      {isLoading ? (
        <View
          pointerEvents="none"
          className="absolute inset-0 items-center justify-center"
        >
          <ActivityIndicator size="large" color="#3B9EFF" />
        </View>
      ) : null}
    </View>
  );
}
