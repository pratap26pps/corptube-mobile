import { View, Text, Pressable } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Avatar } from "./Avatar";
import {
  formatFeedTime,
  getFeedMediaUrl,
  getPostContentType,
} from "@/utils/feed";
import { isUserInList } from "@/utils/interactions";
import { ReportContentSheet } from "@/components/moderation/ReportContentSheet";
import type { FeedItem } from "@/types/feed";

interface FeedCardProps {
  item: FeedItem;
  userId?: string;
  onLike: (item: FeedItem) => void;
  onSave: (item: FeedItem) => void;
  onView?: (postId: string) => void;
}

const CONTENT_ICONS = {
  video: "play-circle" as const,
  event: "ticket" as const,
  image: "image" as const,
};

export function FeedCard({
  item,
  userId,
  onLike,
  onSave,
  onView,
}: FeedCardProps) {
  const router = useRouter();
  const contentType = getPostContentType(item);
  const mediaUrl = getFeedMediaUrl(item);
  const isLiked = isUserInList(item.likedBy, userId);
  const isSaved = isUserInList(item.savedBy, userId);

  function openDetail() {
    onView?.(item._id);
    router.push(`/post/${item._id}`);
  }

  return (
    <View className="bg-white dark:bg-slate-800 mx-4 mb-4 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-700 shadow-sm">
      <Pressable
        onPress={openDetail}
        className="flex-row items-center p-4 active:opacity-80"
        accessibilityRole="button"
        accessibilityLabel={`Post by ${item.user?.fullName}`}
      >
        <Avatar
          uri={item.user?.profilePhoto}
          name={item.user?.fullName}
          size={44}
        />
        <View className="ml-3 flex-1">
          <Text className="font-semibold text-slate-900 dark:text-white">
            {item.user?.fullName}
          </Text>
          <Text className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {item.user?.accountType} · {formatFeedTime(item.createdAt)}
          </Text>
        </View>
        <View className="bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-lg">
          <Ionicons
            name={CONTENT_ICONS[contentType]}
            size={16}
            color="#0A66C2"
          />
        </View>
      </Pressable>

      <Pressable onPress={openDetail} accessibilityRole="imagebutton">
        <View className="relative">
          {mediaUrl ? (
            <Image
              source={{ uri: mediaUrl }}
              style={{ width: "100%", height: 240 }}
              contentFit="cover"
              transition={300}
            />
          ) : (
            <View className="h-60 bg-slate-100 dark:bg-slate-700 items-center justify-center">
              <Ionicons name="document-text-outline" size={48} color="#94A3B8" />
            </View>
          )}
          {contentType === "video" ? (
            <View
              className="absolute inset-0 items-center justify-center"
              pointerEvents="none"
            >
              <View className="w-14 h-14 rounded-full bg-black/50 items-center justify-center">
                <Ionicons name="play" size={28} color="#fff" />
              </View>
            </View>
          ) : null}
        </View>
      </Pressable>

      <View className="px-4 py-3">
        {item.title ? (
          <Text
            className="font-semibold text-slate-900 dark:text-white mb-1"
            numberOfLines={2}
          >
            {item.title}
          </Text>
        ) : null}
        {contentType === "event" ? (
          <View className="flex-row items-center mb-2">
            <Ionicons name="ticket-outline" size={14} color="#0A66C2" />
            <Text className="text-brand-500 text-xs font-semibold ml-1">
              Tap to view & buy tickets
            </Text>
          </View>
        ) : null}
        {item.description ? (
          <Text
            className="text-sm text-slate-600 dark:text-slate-300 mb-3"
            numberOfLines={3}
          >
            {item.description}
          </Text>
        ) : null}

        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-4">
            <Pressable
              onPress={() => onLike(item)}
              className="flex-row items-center"
              accessibilityRole="button"
              accessibilityLabel={isLiked ? "Unlike" : "Like"}
            >
              <Ionicons
                name={isLiked ? "heart" : "heart-outline"}
                size={22}
                color={isLiked ? "#DC2626" : "#64748B"}
              />
              <Text className="text-sm text-slate-600 dark:text-slate-300 ml-1.5">
                {item.totalLikes ?? 0}
              </Text>
            </Pressable>

            <Pressable
              onPress={openDetail}
              className="flex-row items-center"
              accessibilityRole="button"
              accessibilityLabel="Comments"
            >
              <Ionicons name="chatbubble-outline" size={20} color="#64748B" />
              <Text className="text-sm text-slate-600 dark:text-slate-300 ml-1.5">
                {item.totalComments ?? 0}
              </Text>
            </Pressable>

            <View className="flex-row items-center">
              <Ionicons name="eye-outline" size={20} color="#64748B" />
              <Text className="text-sm text-slate-600 dark:text-slate-300 ml-1.5">
                {item.totalViews ?? 0}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => onSave(item)}
            accessibilityRole="button"
            accessibilityLabel={isSaved ? "Unsave" : "Save"}
          >
            <Ionicons
              name={isSaved ? "bookmark" : "bookmark-outline"}
              size={22}
              color={isSaved ? "#0A66C2" : "#64748B"}
            />
          </Pressable>
        </View>

        <View className="flex-row justify-end mt-2 pt-2 border-t border-slate-100 dark:border-slate-700">
          <ReportContentSheet
            contentType={
              contentType === "video"
                ? "video"
                : contentType === "event"
                  ? "event"
                  : "post"
            }
            contentId={item._id}
          />
        </View>
      </View>
    </View>
  );
}
