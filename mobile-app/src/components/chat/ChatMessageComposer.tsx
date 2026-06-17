import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Audio } from "expo-av";
import { Ionicons } from "@expo/vector-icons";
import type { ChatMediaType } from "@/services/media.service";

export interface PendingChatMedia {
  uri: string;
  mediaType: ChatMediaType;
}

interface ChatMessageComposerProps {
  text: string;
  onChangeText: (value: string) => void;
  onSendText: () => void;
  onSendMedia: (payload: {
    uri: string;
    mediaType: ChatMediaType;
    caption?: string;
  }) => Promise<void>;
  onTypingChange: (isTyping: boolean) => void;
  onFocus?: () => void;
  uploading: boolean;
  paddingBottom: number;
  editing?: boolean;
  onCancelEdit?: () => void;
}

function formatRecordingTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function ChatMessageComposer({
  text,
  onChangeText,
  onSendText,
  onSendMedia,
  onTypingChange,
  onFocus,
  uploading,
  paddingBottom,
  editing = false,
  onCancelEdit,
}: ChatMessageComposerProps) {
  const recordingRef = useRef<Audio.Recording | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [pendingMedia, setPendingMedia] = useState<PendingChatMedia | null>(null);
  const [recording, setRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      recordingRef.current?.stopAndUnloadAsync().catch(() => {});
    };
  }, []);

  function clearRecordingTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRecordingSeconds(0);
  }

  async function ensureMediaLibraryPermission() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Allow photo library access to share media.");
      return false;
    }
    return true;
  }

  async function ensureCameraPermission() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Allow camera access to take photos.");
      return false;
    }
    return true;
  }

  async function ensureMicPermission() {
    const { status } = await Audio.requestPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Allow microphone access to record voice messages.");
      return false;
    }
    return true;
  }

  async function pickFromLibrary(mediaType: "image" | "video") {
    if (!(await ensureMediaLibraryPermission())) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes:
        mediaType === "image"
          ? ImagePicker.MediaTypeOptions.Images
          : ImagePicker.MediaTypeOptions.Videos,
      quality: 0.85,
      videoMaxDuration: 60,
    });

    if (result.canceled || !result.assets[0]) return;
    setPendingMedia({ uri: result.assets[0].uri, mediaType });
  }

  async function takePhoto() {
    if (!(await ensureCameraPermission())) return;

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
    });

    if (result.canceled || !result.assets[0]) return;
    setPendingMedia({ uri: result.assets[0].uri, mediaType: "image" });
  }

  function showAttachMenu() {
    Alert.alert("Share media", "Choose what to send", [
      { text: "Photo library", onPress: () => pickFromLibrary("image") },
      { text: "Video library", onPress: () => pickFromLibrary("video") },
      { text: "Take photo", onPress: takePhoto },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  async function startRecording() {
    if (uploading || pendingMedia) return;
    if (!(await ensureMicPermission())) return;

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      recordingRef.current = newRecording;
      setRecording(true);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch {
      Alert.alert("Recording failed", "Could not start voice recording.");
    }
  }

  async function stopRecording() {
    const active = recordingRef.current;
    if (!active) return;

    clearRecordingTimer();
    setRecording(false);
    recordingRef.current = null;

    try {
      await active.stopAndUnloadAsync();
      const uri = active.getURI();
      if (!uri) return;
      setPendingMedia({ uri, mediaType: "audio" });
    } catch {
      Alert.alert("Recording failed", "Could not save voice message.");
    }
  }

  async function handleMicPress() {
    if (recording) {
      await stopRecording();
    } else {
      await startRecording();
    }
  }

  async function handleSendMedia() {
    if (!pendingMedia || uploading) return;
    const caption = text.trim() || undefined;
    await onSendMedia({
      uri: pendingMedia.uri,
      mediaType: pendingMedia.mediaType,
      caption,
    });
    setPendingMedia(null);
    if (caption) onChangeText("");
  }

  const canSendText = !!text.trim() && !uploading && !pendingMedia && !recording;
  const canSendMedia = !!pendingMedia && !uploading && !recording;
  const composerDisabled = uploading || recording || editing;

  return (
    <View
      className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
      style={{ paddingBottom }}
    >
      {editing ? (
        <View className="flex-row items-center justify-between px-4 py-2 bg-brand-50 dark:bg-brand-900/40 border-b border-brand-100 dark:border-brand-800">
          <Text className="text-sm font-medium text-brand-700 dark:text-brand-200">
            Editing message
          </Text>
          <Pressable onPress={onCancelEdit} className="px-2 py-1">
            <Text className="text-sm text-brand-600 dark:text-brand-300">Cancel</Text>
          </Pressable>
        </View>
      ) : null}
      {recording ? (
        <View className="flex-row items-center px-4 py-2 bg-red-50 dark:bg-red-950/30">
          <View className="w-2 h-2 rounded-full bg-red-500 mr-2" />
          <Text className="text-sm text-red-600 dark:text-red-400 flex-1">
            Recording {formatRecordingTime(recordingSeconds)}
          </Text>
          <Pressable onPress={stopRecording} className="px-3 py-1 rounded-full bg-red-500">
            <Text className="text-white text-xs font-semibold">Stop</Text>
          </Pressable>
        </View>
      ) : null}

      {pendingMedia ? (
        <View className="px-4 pt-3 pb-2 border-b border-slate-100 dark:border-slate-700">
          <View className="flex-row items-start">
            {pendingMedia.mediaType === "image" ? (
              <Image
                source={{ uri: pendingMedia.uri }}
                style={{ width: 72, height: 72, borderRadius: 8 }}
                contentFit="cover"
              />
            ) : pendingMedia.mediaType === "video" ? (
              <View className="w-[72px] h-[72px] rounded-lg bg-slate-900 items-center justify-center">
                <Ionicons name="videocam" size={28} color="#fff" />
              </View>
            ) : (
              <View className="flex-row items-center gap-2 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-700">
                <Ionicons name="mic" size={20} color="#0A66C2" />
                <Text className="text-sm text-slate-600 dark:text-slate-300">Voice message</Text>
              </View>
            )}
            <Pressable
              onPress={() => setPendingMedia(null)}
              disabled={uploading}
              className="ml-auto w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 items-center justify-center"
            >
              <Ionicons name="close" size={18} color="#64748B" />
            </Pressable>
          </View>
          <Pressable
            onPress={handleSendMedia}
            disabled={!canSendMedia}
            className={`mt-3 self-end px-4 py-2 rounded-full flex-row items-center gap-2 ${
              canSendMedia ? "bg-brand-500" : "bg-slate-200 dark:bg-slate-700"
            }`}
          >
            {uploading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="send" size={16} color={canSendMedia ? "#fff" : "#94A3B8"} />
            )}
            <Text
              className={`text-sm font-semibold ${
                canSendMedia ? "text-white" : "text-slate-400"
              }`}
            >
              {uploading ? "Sending..." : "Send media"}
            </Text>
          </Pressable>
        </View>
      ) : null}

      <View className="flex-row items-end px-3 pt-2">
        {!editing ? (
          <>
            <Pressable
              onPress={showAttachMenu}
              disabled={composerDisabled}
              className="mb-0.5 w-10 h-10 rounded-full items-center justify-center"
            >
              <Ionicons
                name="add-circle-outline"
                size={26}
                color={composerDisabled ? "#CBD5E1" : "#0A66C2"}
              />
            </Pressable>

            <Pressable
              onPress={handleMicPress}
              disabled={uploading || !!pendingMedia}
              className={`mb-0.5 w-10 h-10 rounded-full items-center justify-center ${
                recording ? "bg-red-100 dark:bg-red-950/40" : ""
              }`}
            >
              <Ionicons
                name={recording ? "stop-circle" : "mic-outline"}
                size={24}
                color={recording ? "#EF4444" : uploading || pendingMedia ? "#CBD5E1" : "#0A66C2"}
              />
            </Pressable>
          </>
        ) : null}

        <TextInput
          value={text}
          onChangeText={(value) => {
            onChangeText(value);
            onTypingChange(!!value.trim());
          }}
          onFocus={() => {
            onFocus?.();
            onTypingChange(!!text.trim());
          }}
          onBlur={() => onTypingChange(false)}
          placeholder={
            editing
              ? "Edit your message..."
              : pendingMedia
                ? "Add a caption (optional)..."
                : "Type a message..."
          }
          placeholderTextColor="#94A3B8"
          multiline
          blurOnSubmit={false}
          editable={!composerDisabled}
          className="flex-1 min-h-[44px] max-h-24 mx-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-700 rounded-2xl text-slate-900 dark:text-white"
        />

        <Pressable
          onPress={onSendText}
          disabled={!canSendText}
          className={`ml-1 mb-0.5 w-11 h-11 rounded-full items-center justify-center ${
            canSendText ? "bg-brand-500" : "bg-slate-200 dark:bg-slate-700"
          }`}
        >
          <Ionicons
            name={editing ? "checkmark" : "send"}
            size={18}
            color={canSendText ? "#fff" : "#94A3B8"}
          />
        </Pressable>
      </View>
    </View>
  );
}
