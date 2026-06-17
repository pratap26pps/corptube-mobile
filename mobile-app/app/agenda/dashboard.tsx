import { View, Text, Pressable, TextInput, FlatList, RefreshControl, ActivityIndicator } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState, useCallback, useEffect } from "react";
import { useMixedFeed } from "@/hooks/useMixedFeed";
import {
  FEED_TABS,
  SPECIAL_TAGS,
  getFeedForTab,
  searchFeedItems,
  type FeedTab,
} from "@/utils/agendaFeed";
import { getFeedMediaUrl, getPostContentType } from "@/utils/feed";
import type { FeedItem } from "@/types/feed";

const PAGE_SIZE = 12;

const STATIC_TAGS = [
  "MOTIVATION",
  "SKILLS",
  "NEWS UPDATES",
  "FINANCIAL",
  "TECHNOLOGY",
  "MONETIZATION",
  "CREATOR",
];

const TAB_LABELS: Record<FeedTab, string> = {
  [FEED_TABS.TRENDING]: "Trending",
  [FEED_TABS.NEW]: "Latest",
  [FEED_TABS.EVENTS]: "Events",
};

function AgendaTile({ item }: { item: FeedItem }) {
  const router = useRouter();
  const mediaUrl = getFeedMediaUrl(item);
  const contentType = getPostContentType(item);
  const iconName =
    contentType === "video"
      ? "play-circle"
      : contentType === "event"
        ? "ticket"
        : "image";

  return (
    <Pressable
      onPress={() => router.push(`/post/${item._id}`)}
      className="flex-1 m-1.5 aspect-[3/4] rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-700"
    >
      <Image
        source={{ uri: mediaUrl }}
        contentFit="cover"
        style={{ width: "100%", height: "100%" }}
      />
      <View className="absolute top-2 left-2 w-7 h-7 rounded-lg bg-white/90 items-center justify-center">
        <Ionicons name={iconName} size={16} color="#0A66C2" />
      </View>
      <View className="absolute bottom-0 left-0 right-0 p-2 bg-black/55">
        <Text className="text-white text-xs font-semibold" numberOfLines={2}>
          {item.title || item.topic}
        </Text>
        <Text className="text-white/70 text-[10px] mt-1">
          {(item.totalViews ?? 0).toLocaleString()} views ·{" "}
          {(item.totalComments ?? item.comments?.length ?? 0).toLocaleString()} comments
        </Text>
      </View>
    </Pressable>
  );
}

function AgendaPagination({
  page,
  totalPages,
  total,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
}) {
  if (!total) return null;

  const start = (page - 1) * PAGE_SIZE + 1;
  const end = Math.min(page * PAGE_SIZE, total);

  return (
    <View className="px-4 py-4 border-t border-slate-200 dark:border-slate-700">
      <Text className="text-xs text-slate-500 text-center mb-3">
        Showing {start}–{end} of {total}
      </Text>
      <View className="flex-row items-center justify-center gap-3">
        <Pressable
          disabled={page <= 1}
          onPress={() => onPageChange(page - 1)}
          className={`flex-row items-center px-3 py-2 rounded-xl border ${
            page <= 1
              ? "border-slate-200 opacity-40"
              : "border-slate-300 dark:border-slate-600"
          }`}
        >
          <Ionicons name="chevron-back" size={16} color="#64748b" />
          <Text className="text-sm text-slate-600 dark:text-slate-300 ml-1">Prev</Text>
        </Pressable>
        <Text className="text-sm text-slate-500">
          Page {page} of {totalPages}
        </Text>
        <Pressable
          disabled={page >= totalPages}
          onPress={() => onPageChange(page + 1)}
          className={`flex-row items-center px-3 py-2 rounded-xl border ${
            page >= totalPages
              ? "border-slate-200 opacity-40"
              : "border-slate-300 dark:border-slate-600"
          }`}
        >
          <Text className="text-sm text-slate-600 dark:text-slate-300 mr-1">Next</Text>
          <Ionicons name="chevron-forward" size={16} color="#64748b" />
        </Pressable>
      </View>
    </View>
  );
}

export default function AgendaDashboardScreen() {
  const router = useRouter();
  const [searchText, setSearchText] = useState("");
  const [activeTab, setActiveTab] = useState<FeedTab>(FEED_TABS.TRENDING);
  const [page, setPage] = useState(1);

  const { mixedFeed, isLoading, isRefreshing, refresh } = useMixedFeed();

  const feedItems = mixedFeed;

  const topicTags = useMemo(() => {
    const dynamic = [
      ...new Set(
        feedItems.flatMap((post) => post.keywords || []).map((tag) => tag.toUpperCase())
      ),
    ];
    return [...new Set([...STATIC_TAGS, ...dynamic])].filter(
      (tag) => !SPECIAL_TAGS.includes(tag as FeedTab)
    );
  }, [feedItems]);

  const isSearching = searchText.trim().length > 0;

  const displayedItems = useMemo(() => {
    if (isSearching) return searchFeedItems(feedItems, searchText);
    return getFeedForTab(feedItems, activeTab);
  }, [feedItems, activeTab, searchText, isSearching]);

  useEffect(() => {
    setPage(1);
  }, [activeTab, searchText]);

  const totalPages = Math.max(1, Math.ceil(displayedItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return displayedItems.slice(start, start + PAGE_SIZE);
  }, [displayedItems, safePage]);

  const renderItem = useCallback(
    ({ item }: { item: FeedItem }) => <AgendaTile item={item} />,
    []
  );

  const ListHeader = useCallback(
    () => (
      <View className="px-4 pb-4">
        <Text className="text-2xl font-bold text-slate-900 dark:text-white text-center">
          What&apos;s on your agenda?
        </Text>
        <Text className="text-slate-500 text-center mt-1 mb-4">
          Explore videos and topics by category
        </Text>

        <View className="flex-row items-center bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 px-3 mb-4">
          <Ionicons name="search" size={18} color="#64748b" />
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search posts, descriptions, or creators..."
            placeholderTextColor="#94a3b8"
            className="flex-1 py-3 px-2 text-slate-900 dark:text-white"
          />
          {searchText.length > 0 ? (
            <Pressable onPress={() => setSearchText("")}>
              <Ionicons name="close-circle" size={18} color="#94a3b8" />
            </Pressable>
          ) : null}
        </View>

        <View className="flex-row flex-wrap gap-2 mb-4">
          {SPECIAL_TAGS.map((tab) => {
            const selected = !isSearching && activeTab === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => {
                  setSearchText("");
                  setActiveTab(tab);
                  setPage(1);
                }}
                className={`px-4 py-2 rounded-xl ${
                  selected ? "bg-brand-500" : "bg-slate-100 dark:bg-slate-800"
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${
                    selected ? "text-white" : "text-slate-700 dark:text-slate-200"
                  }`}
                >
                  {TAB_LABELS[tab]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {!isSearching && (
          <View className="mb-4 pt-3 border-t border-slate-200 dark:border-slate-700">
            <Text className="text-sm font-medium text-slate-500 mb-3">Browse topics</Text>
            <View className="flex-row flex-wrap gap-2">
              {topicTags.map((tag) => (
                <Pressable
                  key={tag}
                  onPress={() =>
                    router.push(`/agenda/${tag.trim().replace(/\s+/g, "-")}`)
                  }
                  className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800"
                >
                  <Text className="text-xs font-medium text-slate-700 dark:text-slate-200">
                    {tag}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        <Text className="text-sm font-medium text-slate-500 mb-2">
          {isSearching
            ? `Results for "${searchText.trim()}"`
            : TAB_LABELS[activeTab]}
        </Text>
      </View>
    ),
    [searchText, activeTab, isSearching, topicTags, router]
  );

  const ListFooter = useCallback(
    () => (
      <AgendaPagination
        page={safePage}
        totalPages={totalPages}
        total={displayedItems.length}
        onPageChange={setPage}
      />
    ),
    [safePage, totalPages, displayedItems.length]
  );

  if (isLoading && feedItems.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-slate-900">
        <ActivityIndicator size="large" color="#0A66C2" />
      </View>
    );
  }

  return (
    <FlatList
      data={paginatedItems}
      keyExtractor={(item) => item._id}
      renderItem={renderItem}
      numColumns={2}
      ListHeaderComponent={ListHeader}
      ListFooterComponent={ListFooter}
      ListEmptyComponent={
        <Text className="text-center text-slate-500 py-10 px-4">
          {isSearching
            ? `No posts match "${searchText.trim()}".`
            : "No posts in this feed yet."}
        </Text>
      }
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor="#0A66C2" />
      }
      contentContainerStyle={{ paddingBottom: 24 }}
      className="flex-1 bg-slate-50 dark:bg-slate-900"
    />
  );
}
