import { useEffect, useRef, useState } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { WebView } from "react-native-webview";
import { InlineVideoPlayer } from "@/components/feed/InlineVideoPlayer";
import { LESSON_VIDEO_COMPLETE_RATIO } from "@/constants/learn";
import { fetchLessonPlayback } from "@/services/lms.service";
import { getAuthToken } from "@/utils/secureStorage";

const LESSON_PLAYER_HEADER = "lesson";

interface PrivateLessonPlayerProps {
  lessonId: string;
  title?: string;
  hasVideo?: boolean;
  onWatchThresholdReached?: () => void;
  watchThresholdDisabled?: boolean;
}

function getYoutubeVideoId(url = "") {
  const embedMatch = url.match(/embed\/([^?&/]+)/);
  if (embedMatch) return embedMatch[1];
  const watchMatch = url.match(/[?&]v=([^&]+)/);
  if (watchMatch) return watchMatch[1];
  const shortMatch = url.match(/youtu\.be\/([^?&/]+)/);
  if (shortMatch) return shortMatch[1];
  return "";
}

function buildYoutubeProgressHtml(videoId: string, threshold: number) {
  return `<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
    <style>
      html, body { margin: 0; padding: 0; background: #0f172a; height: 100%; }
      #player { width: 100%; height: 100%; }
    </style>
  </head>
  <body>
    <div id="player"></div>
    <script>
      var threshold = ${threshold};
      var fired = false;
      function postReached() {
        if (fired) return;
        fired = true;
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: "threshold" }));
      }
      var tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
      var player;
      function onYouTubeIframeAPIReady() {
        player = new YT.Player("player", {
          videoId: "${videoId}",
          playerVars: { rel: 0, modestbranding: 1, playsinline: 1 },
          events: {
            onStateChange: function(e) {
              if (e.data === YT.PlayerState.ENDED) postReached();
            }
          }
        });
        setInterval(function() {
          if (!player || !player.getDuration) return;
          var duration = player.getDuration();
          var current = player.getCurrentTime();
          if (duration > 0 && current / duration >= threshold) postReached();
        }, 1500);
      }
    </script>
  </body>
</html>`;
}

export function PrivateLessonPlayer({
  lessonId,
  title,
  hasVideo = true,
  onWatchThresholdReached,
  watchThresholdDisabled = false,
}: PrivateLessonPlayerProps) {
  const [playbackUrl, setPlaybackUrl] = useState<string | null>(null);
  const [playbackHeaders, setPlaybackHeaders] = useState<Record<string, string> | null>(
    null
  );
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const firedRef = useRef(false);

  useEffect(() => {
    firedRef.current = false;
  }, [lessonId, playbackUrl, embedUrl]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!hasVideo) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      setPlaybackUrl(null);
      setPlaybackHeaders(null);
      setEmbedUrl(null);

      try {
        const playback = await fetchLessonPlayback(lessonId);
        if (cancelled) return;

        if (playback.playbackType === "youtube" && playback.embedUrl) {
          setEmbedUrl(playback.embedUrl);
        } else if (
          (playback.playbackType === "secure-stream" || playback.playbackType === "stream") &&
          playback.playbackUrl
        ) {
          const token = await getAuthToken();
          setPlaybackUrl(playback.playbackUrl);
          setPlaybackHeaders(
            token
              ? {
                  Authorization: `Bearer ${token}`,
                  "X-CorpTube-Player": LESSON_PLAYER_HEADER,
                }
              : null
          );
        } else {
          throw new Error("Video unavailable");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load video");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [lessonId, hasVideo]);

  function handleThresholdReached() {
    if (firedRef.current || watchThresholdDisabled || !onWatchThresholdReached) return;
    firedRef.current = true;
    onWatchThresholdReached();
  }

  if (!hasVideo) return null;

  if (loading) {
    return (
      <View className="h-52 bg-slate-900 items-center justify-center">
        <ActivityIndicator size="large" color="#3B9EFF" />
        <Text className="text-slate-400 text-sm mt-3">Loading secure video…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="h-40 bg-slate-900 items-center justify-center px-6">
        <Text className="text-red-300 text-sm text-center">{error}</Text>
      </View>
    );
  }

  if (embedUrl) {
    const videoId = getYoutubeVideoId(embedUrl);
    const html = videoId
      ? buildYoutubeProgressHtml(videoId, LESSON_VIDEO_COMPLETE_RATIO)
      : null;

    return (
      <View style={{ width: "100%", height: 220, backgroundColor: "#0f172a" }}>
        <WebView
          source={html ? { html } : { uri: embedUrl }}
          allowsFullscreenVideo
          mediaPlaybackRequiresUserAction={false}
          javaScriptEnabled
          onMessage={(event) => {
            try {
              const data = JSON.parse(event.nativeEvent.data);
              if (data?.type === "threshold") handleThresholdReached();
            } catch {
              /* ignore */
            }
          }}
          style={{ flex: 1, backgroundColor: "#0f172a" }}
        />
      </View>
    );
  }

  if (playbackUrl) {
    const source = playbackHeaders
      ? { uri: playbackUrl, headers: playbackHeaders }
      : playbackUrl;

    return (
      <InlineVideoPlayer
        key={`${lessonId}-${playbackUrl}`}
        uri={source}
        height={220}
        allowsPictureInPicture={false}
        onWatchThresholdReached={handleThresholdReached}
        watchThresholdDisabled={watchThresholdDisabled}
      />
    );
  }

  return null;
}
