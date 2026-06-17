import { View, Text, Pressable, Alert } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import type { ChatMessage } from "@/types/chat";
import { ChatAudioPlayer } from "./ChatAudioPlayer";
import { ChatVideoBubble } from "./ChatVideoBubble";
import { ChatReadReceipt } from "./ChatReadReceipt";
import type { SavableMediaType } from "@/utils/downloadMedia";
import {
  canDeleteChatMessage,
  canEditChatMessage,
} from "@/utils/chatMessages";

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

interface ChatBubbleProps {
  message: ChatMessage;
  isMine: boolean;
  myId?: string;
  senderName?: string;
  onEdit?: (message: ChatMessage) => void;
  onDelete?: (message: ChatMessage) => void;
  onOpenMedia?: (uri: string, mediaType: SavableMediaType) => void;
}

function renderMedia(
  message: ChatMessage,
  isMine: boolean,
  onOpenMedia?: (uri: string, mediaType: SavableMediaType) => void
) {
  if (!message.media) return null;

  if (message.mediaType === "image") {
    return (
      <Pressable
        onPress={() => onOpenMedia?.(message.media!, "image")}
        accessibilityLabel="Open photo"
        style={{ marginBottom: 4 }}
      >
        <View className="relative">
          <Image
            source={{ uri: message.media }}
            style={{ width: 200, height: 140, borderRadius: 8 }}
            contentFit="cover"
          />
          <View className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-black/45 items-center justify-center">
            <Ionicons name="expand-outline" size={14} color="#fff" />
          </View>
        </View>
      </Pressable>
    );
  }

  if (message.mediaType === "video") {
    return (
      <ChatVideoBubble
        uri={message.media}
        onExpand={() => onOpenMedia?.(message.media!, "video")}
      />
    );
  }

  if (message.mediaType === "audio") {
    return (
      <View className="mb-1">
        <ChatAudioPlayer uri={message.media} isMine={isMine} />
      </View>
    );
  }

  return null;
}

function showMessageActions(
  message: ChatMessage,
  myId: string | undefined,
  onEdit?: (message: ChatMessage) => void,
  onDelete?: (message: ChatMessage) => void
) {
  const canEdit = canEditChatMessage(message, myId);
  const canDelete = canDeleteChatMessage(message, myId);
  if (!canEdit && !canDelete) return;

  const options: { text: string; style?: "destructive" | "cancel"; onPress?: () => void }[] = [];

  if (canEdit && onEdit) {
    options.push({ text: "Edit", onPress: () => onEdit(message) });
  }
  if (canDelete && onDelete) {
    options.push({
      text: "Delete",
      style: "destructive",
      onPress: () => {
        Alert.alert("Delete message", "This message will be removed for everyone.", [
          { text: "Cancel", style: "cancel" },
          { text: "Delete", style: "destructive", onPress: () => onDelete(message) },
        ]);
      },
    });
  }
  options.push({ text: "Cancel", style: "cancel" });

  Alert.alert("Message", "Choose an action", options);
}

export function ChatBubble({
  message,
  isMine,
  myId,
  senderName,
  onEdit,
  onDelete,
  onOpenMedia,
}: ChatBubbleProps) {
  const showActions =
    isMine &&
    (canEditChatMessage(message, myId) || canDeleteChatMessage(message, myId));

  const hasOpenableMedia =
    !!message.media &&
    (message.mediaType === "image" || message.mediaType === "video");

  return (
    <View className={`mb-2 px-4 ${isMine ? "items-end" : "items-start"}`}>
      {!isMine && senderName ? (
        <Text className="text-[11px] font-medium text-slate-500 mb-1 ml-1">
          {senderName}
        </Text>
      ) : null}
      <Pressable
        onLongPress={() => showMessageActions(message, myId, onEdit, onDelete)}
        delayLongPress={350}
        disabled={!showActions}
      >
        <View
          className={`max-w-[80%] px-3 py-2.5 rounded-2xl ${
            isMine
              ? "bg-brand-500 rounded-br-sm"
              : "bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-bl-sm"
          }`}
        >
          {hasOpenableMedia ? (
            <View className="relative">
              {renderMedia(message, isMine, onOpenMedia)}
            </View>
          ) : (
            renderMedia(message, isMine, onOpenMedia)
          )}
          {message.text ? (
            <Text
              className={`text-sm leading-5 ${
                isMine ? "text-white" : "text-slate-900 dark:text-white"
              }`}
            >
              {message.text}
              {message.edited ? (
                <Text className={isMine ? "text-white/60" : "text-slate-400"}>
                  {" "}
                  (edited)
                </Text>
              ) : null}
            </Text>
          ) : null}
          <View
            className={`flex-row items-center mt-1 ${isMine ? "justify-end" : "justify-start"}`}
          >
            {message.status === "sending" && isMine ? (
              <Text className="text-[10px] text-white/70 mr-1">Sending...</Text>
            ) : null}
            {message.status === "error" && isMine ? (
              <Text className="text-[10px] text-red-200 mr-1">Failed</Text>
            ) : null}
            <Text
              className={`text-[10px] ${
                isMine ? "text-white/70" : "text-slate-400"
              }`}
            >
              {formatTime(message.createdAt)}
            </Text>
            {isMine && message.status !== "error" ? (
              <ChatReadReceipt message={message} />
            ) : null}
          </View>
        </View>
      </Pressable>
    </View>
  );
}
