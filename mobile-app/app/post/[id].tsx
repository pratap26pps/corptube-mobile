import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { patchFeedItemInCache } from "@/utils/feedCache";
import { Ionicons } from "@expo/vector-icons";
import { fetchPostDetail } from "@/services/interactions.service";
import { fetchEventByFeedPost } from "@/services/events.service";
import { FEED_QUERY_KEYS } from "@/constants/feed";
import { EVENTS_QUERY_KEYS } from "@/constants/events";
import { useFeedInteractions } from "@/hooks/useFeedInteractions";
import { useAuth } from "@/hooks/useAuth";
import { Avatar } from "@/components/feed/Avatar";
import { InlineVideoPlayer } from "@/components/feed/InlineVideoPlayer";
import { PostComments } from "@/components/feed/PostComments";
import { DetailScreenHeader } from "@/components/navigation/DetailScreenHeader";
import { EventTicketPanel } from "@/components/events/EventTicketPanel";
import {
  formatFeedTime,
  getFeedMediaUrl,
  getPostContentType,
} from "@/utils/feed";
import { isUserInList, sameUserId } from "@/utils/interactions";
import { ReportContentSheet } from "@/components/moderation/ReportContentSheet";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { ShareToFriendsModal } from "@/components/share/ShareToFriendsModal";
import type { PostComment, FeedItem } from "@/types/feed";

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.id ?? user?._id;
  const queryClient = useQueryClient();
  const scrollRef = useRef<ScrollView>(null);
  const cardYRef = useRef(0);
  const commentsInCardYRef = useRef(0);
  const [shareOpen, setShareOpen] = useState(false);

  const { data: post, isLoading, error } = useQuery({
    queryKey: FEED_QUERY_KEYS.postDetail(id ?? ""),
    queryFn: () => fetchPostDetail(id!),
    enabled: !!id,
  });

  const contentType = post ? getPostContentType(post) : "image";
  const isEvent = contentType === "event";

  const eventQuery = useQuery({
    queryKey: [...EVENTS_QUERY_KEYS.detail(id ?? ""), "feed-post"],
    queryFn: () => fetchEventByFeedPost(id!),
    enabled: !!id && isEvent,
  });

  const patchPost = (postId: string, patch: Partial<FeedItem>) => {
    patchFeedItemInCache(queryClient, postId, patch);
  };

  const { handleLike, handleSave, trackView, requireAuth } = useFeedInteractions({
    userId,
    onUpdate: patchPost,
  });

  useEffect(() => {
    if (id) trackView(id);
  }, [id, trackView]);

  function openProfile() {
    const authorId = post?.user?._id ?? post?.user?.id;
    if (!authorId) return;
    router.push(`/network/user/${authorId}`);
  }

  function openChat() {
    const authorId = post?.user?._id;
    if (!authorId) return;
    if (!userId) {
      requireAuth();
      return;
    }
    if (sameUserId(authorId, userId)) return;
    router.push(`/chat/${authorId}`);
  }

  function scrollToComments() {
    scrollRef.current?.scrollTo({
      y: cardYRef.current + commentsInCardYRef.current,
      animated: true,
    });
  }

  function handleCommentAdded(comment: PostComment) {
    if (!post) return;
    patchPost(post._id, {
      comments: [...(post.comments ?? []), comment],
      totalComments: (post.totalComments ?? 0) + 1,
    });
  }

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-brand-900">
        <ActivityIndicator size="large" color="#0A66C2" />
      </View>
    );
  }

  if (error || !post) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-brand-900 px-6">
        <AlertBanner message="Post not found or failed to load." />
        <Pressable onPress={() => router.back()} className="mt-4">
          <Text className="text-brand-500 font-medium">Go back</Text>
        </Pressable>
      </View>
    );
  }

  const mediaUrl = getFeedMediaUrl(post);
  const isVideo = contentType === "video" && !!post.videoUrl;
  const isLiked = isUserInList(post.likedBy, userId);
  const isSaved = isUserInList(post.savedBy, userId);
  const heroImage = mediaUrl || eventQuery.data?.imageUrl;
  const authorId = post.user?._id;
  const isOwnPost = sameUserId(authorId, userId);

  return (
    <View className="flex-1 bg-slate-50 dark:bg-brand-900">
      <DetailScreenHeader />

      <ScrollView ref={scrollRef} className="flex-1" bounces={false}>
        <View className="relative bg-slate-900">
          {isVideo ? (
            <InlineVideoPlayer uri={post.videoUrl!} height={300} />
          ) : heroImage ? (
            <Image
              source={{ uri: heroImage }}
              style={{ width: "100%", height: 300 }}
              contentFit="cover"
            />
          ) : (
            <View className="h-[300px] bg-slate-800 items-center justify-center">
              <Ionicons name="image-outline" size={48} color="#64748B" />
            </View>
          )}

          {isEvent ? (
            <View className="absolute bottom-3 left-3 flex-row items-center px-3 py-1.5 rounded-full bg-brand-500">
              <Ionicons name="ticket" size={14} color="#fff" />
              <Text className="text-white text-xs font-semibold ml-1.5">Event</Text>
            </View>
          ) : null}
        </View>

        <Pressable
          onPress={openProfile}
          className="bg-white dark:bg-slate-800 px-4 py-4 flex-row items-center border-b border-slate-100 dark:border-slate-700 active:opacity-90"
          accessibilityRole="button"
          accessibilityLabel={`View ${post.user?.fullName}'s profile`}
        >
          <Avatar
            uri={post.user?.profilePhoto}
            name={post.user?.fullName}
            size={48}
          />
          <View className="ml-3 flex-1">
            <Text className="font-semibold text-slate-900 dark:text-white text-base">
              {post.user?.fullName}
            </Text>
            <Text className="text-sm text-slate-500 dark:text-slate-400">
              {post.user?.accountType} · {formatFeedTime(post.createdAt)}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </Pressable>

        {!isOwnPost ? (
          <View className="px-4 pt-3">
            <Pressable
              onPress={openChat}
              className="flex-row items-center justify-center py-3 rounded-xl bg-brand-500 active:opacity-90"
              accessibilityRole="button"
              accessibilityLabel={`Chat with ${post.user?.fullName}`}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={20} color="#fff" />
              <Text className="text-white font-semibold ml-2">
                Chat with {post.user?.fullName?.split(" ")[0] ?? "author"}
              </Text>
            </Pressable>
          </View>
        ) : null}

        <View
          className="bg-white dark:bg-slate-800 mx-4 mt-4 rounded-2xl p-4 border border-slate-100 dark:border-slate-700"
          onLayout={(e) => {
            cardYRef.current = e.nativeEvent.layout.y;
          }}
        >
          {post.title ? (
            <Text className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              {post.title}
            </Text>
          ) : null}
          {post.description ? (
            <Text className="text-base text-slate-700 dark:text-slate-300 leading-6">
              {post.description}
            </Text>
          ) : null}

          {isEvent ? (
            eventQuery.isLoading ? (
              <ActivityIndicator className="mt-6" color="#0A66C2" />
            ) : eventQuery.data ? (
              <EventTicketPanel event={eventQuery.data} post={post} />
            ) : (
              <View className="mt-4">
                <AlertBanner message="Could not load event ticket details." />
              </View>
            )
          ) : null}

          <View className="flex-row items-center gap-5 mt-5 pt-4 border-t border-slate-100 dark:border-slate-700">
            <Pressable
              onPress={() => handleLike(post)}
              className="flex-row items-center"
              accessibilityRole="button"
              accessibilityLabel={isLiked ? "Unlike" : "Like"}
            >
              <Ionicons
                name={isLiked ? "heart" : "heart-outline"}
                size={24}
                color={isLiked ? "#DC2626" : "#64748B"}
              />
              <Text className="ml-2 text-slate-700 dark:text-slate-300">
                {post.totalLikes ?? 0}
              </Text>
            </Pressable>

            <Pressable
              onPress={scrollToComments}
              className="flex-row items-center"
              accessibilityRole="button"
              accessibilityLabel="View comments"
            >
              <Ionicons name="chatbubble-outline" size={22} color="#64748B" />
              <Text className="ml-2 text-slate-700 dark:text-slate-300">
                {post.totalComments ?? post.comments?.length ?? 0}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setShareOpen(true)}
              className="flex-row items-center"
              accessibilityRole="button"
              accessibilityLabel="Share with friend"
            >
              <Ionicons name="share-social-outline" size={22} color="#64748B" />
              <Text className="ml-2 text-slate-700 dark:text-slate-300">Share</Text>
            </Pressable>

            <Pressable
              onPress={() => handleSave(post)}
              className="flex-row items-center"
              accessibilityRole="button"
              accessibilityLabel={isSaved ? "Unsave" : "Save"}
            >
              <Ionicons
                name={isSaved ? "bookmark" : "bookmark-outline"}
                size={24}
                color={isSaved ? "#0A66C2" : "#64748B"}
              />
              <Text className="ml-2 text-slate-700 dark:text-slate-300">
                {post.totalSaved ?? 0}
              </Text>
            </Pressable>

            <View className="flex-row items-center">
              <Ionicons name="eye-outline" size={22} color="#64748B" />
              <Text className="ml-2 text-slate-700 dark:text-slate-300">
                {post.totalViews ?? 0}
              </Text>
            </View>

            <ReportContentSheet
              contentType={contentType === "event" ? "event" : contentType === "video" ? "video" : "post"}
              contentId={post._id}
            />
          </View>

          <View
            onLayout={(e) => {
              commentsInCardYRef.current = e.nativeEvent.layout.y;
            }}
          >
            <PostComments
              postId={post._id}
              userId={userId}
              comments={post.comments}
              totalComments={post.totalComments}
              onCommentAdded={handleCommentAdded}
              onRequireAuth={requireAuth}
            />
          </View>
        </View>

        <View className="h-8" />
      </ScrollView>

      {post ? (
        <ShareToFriendsModal
          visible={shareOpen}
          onClose={() => setShareOpen(false)}
          shareText={`Shared a ${contentType}: ${post.title || post.description?.slice(0, 40) || "post"}`}
          mediaPayload={{
            postId: post._id,
            title: post.title || post.heading || "Shared post",
            imageUrl: post.imageUrl || post.thumbnailUrl || null,
            videoUrl: post.videoUrl || null,
          }}
          mediaType="post"
        />
      ) : null}
    </View>
  );
}
