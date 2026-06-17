import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Avatar } from "@/components/feed/Avatar";
import type { Conversation } from "@/types/chat";
import type { FeedAuthor } from "@/types/api";

function getOtherParticipant(
  conversation: Conversation,
  myId: string
): FeedAuthor | undefined {
  return conversation.participants?.find(
    (p) => String(p._id) !== String(myId)
  );
}

function formatPreviewTime(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  return isToday
    ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString([], { month: "short", day: "numeric" });
}

interface ConversationRowProps {
  conversation: Conversation;
  myId: string;
  onPress: (target: { id: string; isGroup?: boolean }) => void;
}

export function ConversationRow({
  conversation,
  myId,
  onPress,
}: ConversationRowProps) {
  const isGroup = conversation.isGroup;
  const partner = isGroup ? undefined : getOtherParticipant(conversation, myId);
  if (!isGroup && !partner) return null;

  const last = conversation.lastMessage;
  const preview =
    last?.text ||
    (last?.mediaType === "image"
      ? "📷 Photo"
      : last?.mediaType === "video"
        ? "🎬 Video"
        : last?.mediaType === "audio"
          ? "🎤 Voice message"
          : last?.media
            ? "📎 Media"
            : "No messages yet");
  const unread = last && String(last.sender) !== String(myId) && !last.isRead;
  const title = isGroup
    ? conversation.name || "Group Chat"
    : partner!.fullName;
  const subtitle = isGroup
    ? `${conversation.participants?.length || 0} members`
    : `@${partner!.userId}`;

  return (
    <Pressable
      onPress={() =>
        onPress({
          id: isGroup ? conversation._id : partner!._id,
          isGroup,
        })
      }
      className="flex-row items-center px-4 py-3 bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 active:opacity-90"
    >
      {isGroup ? (
        <View className="w-12 h-12 rounded-full bg-brand-50 items-center justify-center">
          <Ionicons name="people" size={22} color="#0A66C2" />
        </View>
      ) : (
        <Avatar uri={partner!.profilePhoto} name={partner!.fullName} size={48} />
      )}
      <View className="ml-3 flex-1">
        <View className="flex-row items-center justify-between">
          <Text className="font-semibold text-slate-900 dark:text-white">
            {title}
          </Text>
          <Text className="text-xs text-slate-400">
            {formatPreviewTime(last?.createdAt ?? conversation.updatedAt)}
          </Text>
        </View>
        <Text className="text-xs text-slate-400">{subtitle}</Text>
        <Text
          className={`text-sm mt-0.5 ${unread ? "font-medium text-slate-900 dark:text-white" : "text-slate-500"}`}
          numberOfLines={1}
        >
          {preview}
        </Text>
      </View>
      {unread ? (
        <View className="w-2.5 h-2.5 rounded-full bg-brand-500 ml-2" />
      ) : null}
    </Pressable>
  );
}
