import { useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import { Stack, useRouter, useFocusEffect } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { fetchSavedItems } from "@/services/saved.service";
import { toggleSave } from "@/services/interactions.service";
import { toggleSkillSave } from "@/services/skills.service";
import { toggleProjectSave } from "@/services/projects.service";
import { useAuth } from "@/hooks/useAuth";
import { PROFILE_QUERY_KEYS } from "@/constants/profile";
import type { FeedPost, Project, Skill } from "@/types/api";

type SavedTab = "all" | "posts" | "videos" | "events" | "skills" | "projects";

const TABS: { id: SavedTab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: "all", label: "All", icon: "bookmark" },
  { id: "posts", label: "Posts", icon: "image-outline" },
  { id: "videos", label: "Videos", icon: "videocam-outline" },
  { id: "events", label: "Events", icon: "ticket-outline" },
  { id: "projects", label: "Projects", icon: "briefcase-outline" },
  { id: "skills", label: "Skills", icon: "school-outline" },
];

const TYPE_COLORS: Record<string, string> = {
  Post: "#0A66C2",
  Video: "#7C3AED",
  Event: "#059669",
  Project: "#0A66C2",
  Skill: "#0A66C2",
};

interface SavedListItem {
  id: string;
  type: SavedTab;
  typeLabel: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  route: string;
}

function EmptyState({ message }: { message: string }) {
  return (
    <View className="items-center py-16 px-8">
      <View className="w-16 h-16 rounded-2xl bg-brand-500/10 items-center justify-center mb-4">
        <Ionicons name="bookmark-outline" size={32} color="#0A66C2" />
      </View>
      <Text className="text-slate-400 text-center leading-5">{message}</Text>
    </View>
  );
}

export default function SavedScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?._id ?? user?.id;
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<SavedTab>("all");

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: PROFILE_QUERY_KEYS.saved(),
    queryFn: () => fetchSavedItems(),
  });

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const { posts, videos, events, skills, projects, all, counts } = useMemo(() => {
    const payload = data?.data;
    if (!payload) {
      return {
        posts: [],
        videos: [],
        events: [],
        skills: [],
        projects: [],
        all: [],
        counts: { all: 0, posts: 0, videos: 0, events: 0, skills: 0, projects: 0 },
      };
    }

    const posts = (payload.posts ?? []).map((p: FeedPost) => ({
      id: p._id,
      type: "posts" as const,
      typeLabel: "Post",
      title: p.title || p.description?.slice(0, 60) || "Post",
      subtitle: p.user?.fullName,
      imageUrl: p.imageUrl || p.thumbnailUrl,
      route: `/post/${p._id}`,
    }));

    const videos = (payload.videos ?? []).map((p: FeedPost) => ({
      id: p._id,
      type: "videos" as const,
      typeLabel: "Video",
      title: p.title || "Video",
      subtitle: p.user?.fullName,
      imageUrl: p.thumbnailUrl || p.imageUrl,
      route: `/post/${p._id}`,
    }));

    const events = (payload.events ?? []).map((p: FeedPost) => ({
      id: p._id,
      type: "events" as const,
      typeLabel: "Event",
      title: p.title || "Event",
      subtitle: p.user?.fullName,
      imageUrl: p.imageUrl || p.thumbnailUrl,
      route: `/post/${p._id}`,
    }));

    const skills = (payload.skills ?? []).map((s: Skill) => ({
      id: s._id,
      type: "skills" as const,
      typeLabel: "Skill",
      title: s.heading || s.topic || "Skill",
      subtitle: s.user?.fullName || s.topic,
      imageUrl: s.skillsImage,
      route: `/learn/skill/${s._id}`,
    }));

    const projects = (payload.projects ?? []).map((p: Project) => ({
      id: p._id,
      type: "projects" as const,
      typeLabel: "Project",
      title: p.heading || p.topic || "Project",
      subtitle: p.user?.fullName || p.topic,
      imageUrl: p.projectsImage,
      route: `/post/${p._id}`,
    }));

    const all = [...posts, ...videos, ...events, ...skills, ...projects];
    return {
      posts,
      videos,
      events,
      skills,
      projects,
      all,
      counts: {
        all: all.length,
        posts: posts.length,
        videos: videos.length,
        events: events.length,
        skills: skills.length,
        projects: projects.length,
      },
    };
  }, [data]);

  const items = useMemo((): SavedListItem[] => {
    if (tab === "all") return all;
    if (tab === "posts") return posts;
    if (tab === "videos") return videos;
    if (tab === "events") return events;
    if (tab === "skills") return skills;
    return projects;
  }, [tab, all, posts, videos, events, skills, projects]);

  const emptyMessage = useMemo(() => {
    if (tab === "all") return "Nothing saved yet. Bookmark posts, videos, events, projects, and skills from the feed.";
    if (tab === "events") return "No saved events yet. Tap the bookmark on any event ticket post to save it.";
    if (tab === "projects") return "No saved projects yet. Bookmark projects from the Projects tab.";
    return `No saved ${tab} yet.`;
  }, [tab]);

  const handleUnsave = useCallback(
    async (item: SavedListItem) => {
      if (!userId) return;
      try {
        if (item.type === "posts" || item.type === "videos" || item.type === "events") {
          await toggleSave(userId, item.id);
        } else if (item.type === "skills") {
          await toggleSkillSave(item.id, userId, "unsave");
        } else if (item.type === "projects") {
          await toggleProjectSave(item.id, userId, "unsave");
        }
        queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEYS.saved() });
      } catch {
        Alert.alert("Error", "Could not remove saved item.");
      }
    },
    [userId, queryClient]
  );

  return (
    <>
      <Stack.Screen options={{ title: "Saved", headerShown: true }} />
      <View className="flex-1 bg-slate-50 dark:bg-brand-900">
        <View className="px-4 pt-4 pb-2 bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700">
          <View className="flex-row items-center gap-3 mb-1">
            <View className="w-10 h-10 rounded-xl bg-brand-500 items-center justify-center">
              <Ionicons name="bookmark" size={20} color="#fff" />
            </View>
            <View>
              <Text className="text-lg font-bold text-slate-900 dark:text-white">
                Saved items
              </Text>
              <Text className="text-sm text-slate-500 dark:text-slate-400">
                {counts.all} bookmarked
              </Text>
            </View>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12, gap: 8 }}
        >
          {TABS.map((t) => {
            const count = counts[t.id];
            const active = tab === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => setTab(t.id)}
                className={`flex-row items-center gap-1.5 px-4 py-2 rounded-xl border ${
                  active
                    ? "bg-brand-500 border-brand-500"
                    : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600"
                }`}
              >
                <Ionicons
                  name={t.icon}
                  size={16}
                  color={active ? "#fff" : "#64748B"}
                />
                <Text
                  className={`text-sm font-medium ${
                    active ? "text-white" : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {t.label}
                </Text>
                {count > 0 ? (
                  <View
                    className={`px-1.5 py-0.5 rounded-md ${
                      active ? "bg-white/20" : "bg-slate-100 dark:bg-slate-700"
                    }`}
                  >
                    <Text
                      className={`text-[10px] font-semibold ${
                        active ? "text-white" : "text-slate-500"
                      }`}
                    >
                      {count}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>

        {isLoading ? (
          <ActivityIndicator className="mt-12" color="#0A66C2" />
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => `${item.type}-${item.id}`}
            contentContainerStyle={{ padding: 16, paddingBottom: 32, flexGrow: 1 }}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={() => refetch()}
                tintColor="#0A66C2"
              />
            }
            ListEmptyComponent={<EmptyState message={emptyMessage} />}
            renderItem={({ item }) => (
              <View className="flex-row items-center bg-white dark:bg-slate-800 rounded-2xl p-3 mb-3 border border-slate-100 dark:border-slate-700">
                <Pressable
                  onPress={() => router.push(item.route as never)}
                  className="flex-row items-center flex-1 active:opacity-90"
                >
                  {item.imageUrl ? (
                    <Image
                      source={{ uri: item.imageUrl }}
                      style={{ width: 64, height: 64, borderRadius: 12 }}
                      contentFit="cover"
                    />
                  ) : (
                    <View className="w-16 h-16 rounded-xl bg-slate-100 dark:bg-slate-700 items-center justify-center">
                      <Ionicons name="bookmark-outline" size={24} color="#94A3B8" />
                    </View>
                  )}
                  <View className="ml-3 flex-1">
                    <View
                      className="self-start px-2 py-0.5 rounded-md mb-1"
                      style={{ backgroundColor: `${TYPE_COLORS[item.typeLabel] || "#0A66C2"}18` }}
                    >
                      <Text
                        className="text-[10px] font-bold uppercase"
                        style={{ color: TYPE_COLORS[item.typeLabel] || "#0A66C2" }}
                      >
                        {item.typeLabel}
                      </Text>
                    </View>
                    <Text
                      className="font-semibold text-slate-900 dark:text-white"
                      numberOfLines={2}
                    >
                      {item.title}
                    </Text>
                    {item.subtitle ? (
                      <Text className="text-xs text-slate-400 mt-0.5" numberOfLines={1}>
                        {item.subtitle}
                      </Text>
                    ) : null}
                  </View>
                </Pressable>
                <Pressable onPress={() => handleUnsave(item)} hitSlop={8} className="px-2 py-1">
                  <Text className="text-xs font-semibold text-red-500">Unsave</Text>
                </Pressable>
              </View>
            )}
          />
        )}
      </View>
    </>
  );
}
