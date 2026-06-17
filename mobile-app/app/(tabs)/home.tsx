import { useCallback, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  type ViewToken,
} from "react-native";
import { useMixedFeed } from "@/hooks/useMixedFeed";
import { useFeedInteractions } from "@/hooks/useFeedInteractions";
import { useAuth } from "@/hooks/useAuth";
import { FeedCard } from "@/components/feed/FeedCard";
import { FeedListSkeleton } from "@/components/feed/FeedSkeleton";
import { SkillsRail } from "@/components/feed/SkillsRail";
import { ProjectsRail } from "@/components/feed/ProjectsRail";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { HomeHeader } from "@/components/brand/HomeHeader";
import type { FeedItem } from "@/types/feed";

export default function HomeScreen() {
  const { user } = useAuth();
  const userId = user?.id ?? user?._id;

  const {
    mixedFeed,
    skills,
    projects,
    isLoading,
    isRefreshing,
    hasMore,
    isFetchingMore,
    error,
    refresh,
    loadMore,
    updateFeedItem,
  } = useMixedFeed();

  const { handleLike, handleSave, trackView } = useFeedInteractions({
    userId,
    onUpdate: updateFeedItem,
  });

  const viewedInSession = useRef<Set<string>>(new Set());

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      viewableItems.forEach((token) => {
        const item = token.item as FeedItem;
        if (item?._id && !viewedInSession.current.has(item._id)) {
          viewedInSession.current.add(item._id);
          trackView(item._id);
        }
      });
    }
  ).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 60,
    minimumViewTime: 500,
  }).current;

  const renderItem = useCallback(
    ({ item }: { item: FeedItem }) => (
      <FeedCard
        item={item}
        userId={userId}
        onLike={handleLike}
        onSave={handleSave}
        onView={trackView}
      />
    ),
    [userId, handleLike, handleSave, trackView]
  );

  const ListHeader = useCallback(
    () => (
      <View>
        <View className="px-4 pt-2 pb-4">
          <Text className="text-2xl font-bold text-slate-900 dark:text-white">
            {user?.fullName ? `Hi, ${user.fullName.split(" ")[0]}` : "Your Feed"}
          </Text>
          <Text className="text-slate-500 dark:text-slate-400 mt-1">
            Posts · Videos · Events · Skills · Projects
          </Text>
        </View>
        {error ? (
          <View className="px-4 mb-2">
            <AlertBanner message={error} />
          </View>
        ) : null}
        <SkillsRail skills={skills} isLoading={isLoading} />
        <ProjectsRail projects={projects} isLoading={isLoading} />
        {!isLoading && mixedFeed.length > 0 ? (
          <Text className="text-lg font-bold text-slate-900 dark:text-white px-4 mb-2">
            Latest
          </Text>
        ) : null}
      </View>
    ),
    [user, error, skills, projects, isLoading, mixedFeed.length]
  );

  const ListFooter = useCallback(() => {
    if (isFetchingMore) {
      return (
        <View className="py-6 items-center">
          <ActivityIndicator color="#0A66C2" />
        </View>
      );
    }
    if (!hasMore && mixedFeed.length > 0) {
      return (
        <Text className="text-center text-slate-400 text-sm py-8">
          You&apos;re all caught up
        </Text>
      );
    }
    return <View className="h-8" />;
  }, [isFetchingMore, hasMore, mixedFeed.length]);

  const ListEmpty = useCallback(() => {
    if (isLoading) return <FeedListSkeleton count={4} />;
    return (
      <View className="px-4 py-12 items-center">
        <Text className="text-slate-500 text-center text-base">
          No posts yet. Be the first to share something!
        </Text>
      </View>
    );
  }, [isLoading]);

  return (
    <View className="flex-1 bg-slate-50 dark:bg-brand-900">
      <HomeHeader />
      <FlatList
        data={mixedFeed}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        ListHeaderComponent={ListHeader}
        ListFooterComponent={ListFooter}
        ListEmptyComponent={ListEmpty}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing && !isLoading}
            onRefresh={refresh}
            tintColor="#0A66C2"
            colors={["#0A66C2"]}
          />
        }
        onEndReached={() => {
          if (hasMore && !isFetchingMore) loadMore();
        }}
        onEndReachedThreshold={0.4}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        initialNumToRender={5}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews
      />
    </View>
  );
}
