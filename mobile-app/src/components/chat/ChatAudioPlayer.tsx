import { useEffect, useRef, useState } from "react";
import { View, Text, Pressable } from "react-native";
import { Audio } from "expo-av";
import { Ionicons } from "@expo/vector-icons";

interface ChatAudioPlayerProps {
  uri: string;
  isMine: boolean;
}

export function ChatAudioPlayer({ uri, isMine }: ChatAudioPlayerProps) {
  const soundRef = useRef<Audio.Sound | null>(null);
  const [playing, setPlaying] = useState(false);
  const [durationMs, setDurationMs] = useState(0);
  const [positionMs, setPositionMs] = useState(0);

  useEffect(() => {
    return () => {
      soundRef.current?.unloadAsync().catch(() => {});
    };
  }, []);

  async function togglePlayback() {
    if (playing && soundRef.current) {
      await soundRef.current.pauseAsync();
      setPlaying(false);
      return;
    }

    if (!soundRef.current) {
      await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });
      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true },
        (status) => {
          if (!status.isLoaded) return;
          setDurationMs(status.durationMillis ?? 0);
          setPositionMs(status.positionMillis ?? 0);
          if (status.didJustFinish) {
            setPlaying(false);
            setPositionMs(0);
          }
        }
      );
      soundRef.current = sound;
      setPlaying(true);
      return;
    }

    await soundRef.current.playAsync();
    setPlaying(true);
  }

  const seconds = Math.floor((playing ? positionMs : durationMs) / 1000);
  const label = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <View className="flex-row items-center gap-2 min-w-[160px]">
      <Pressable
        onPress={togglePlayback}
        className={`w-9 h-9 rounded-full items-center justify-center ${
          isMine ? "bg-white/20" : "bg-brand-500/10"
        }`}
      >
        <Ionicons
          name={playing ? "pause" : "play"}
          size={18}
          color={isMine ? "#fff" : "#0A66C2"}
        />
      </Pressable>
      <View className="flex-1 h-1 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
        <View
          className={`h-full ${isMine ? "bg-white/70" : "bg-brand-500"}`}
          style={{
            width:
              durationMs > 0
                ? `${Math.min(100, (positionMs / durationMs) * 100)}%`
                : "30%",
          }}
        />
      </View>
      <Text className={`text-xs ${isMine ? "text-white/80" : "text-slate-500"}`}>
        {label}
      </Text>
    </View>
  );
}
