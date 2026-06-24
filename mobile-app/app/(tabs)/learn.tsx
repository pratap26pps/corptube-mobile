import { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  ScrollView,
  TextInput,
  Pressable,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { SkillCard } from "@/components/learn/SkillCard";
import { StreakCard } from "@/components/learn/StreakCard";
import { InstructorAccessBar } from "@/components/learn/InstructorAccessBar";
import { LEARN_QUERY_KEYS, SKILL_CATEGORIES } from "@/constants/learn";
import { fetchSkills } from "@/services/skills.service";
import { fetchStudentDashboard } from "@/services/lms.service";
import { TabScreenWrapper } from "@/components/navigation/TabScreenWrapper";
import type { Skill } from "@/types/api";
import { getEnrollmentProgress } from "@/types/learn";

type LearnView = "explore" | "my-learning";

const selectedSegmentShadow = {
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.1,
  shadowRadius: 2,
  elevation: 2,
} as const;

export default function LearnScreen() {
  const router = useRouter();
  const [view, setView] = useState<LearnView>("explore");
  const [search, setSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState<string | undefined>();

  const skillsQuery = useInfiniteQuery({
    queryKey: [...LEARN_QUERY_KEYS.skills(searchQuery, 1), category ?? "all"],
    queryFn: ({ pageParam }) =>
      fetchSkills(pageParam, 12, searchQuery || undefined),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.pagination?.hasMore ? last.pagination.page + 1 : undefined,
  });

  const dashboardQuery = useQuery({
    queryKey: LEARN_QUERY_KEYS.dashboard,
    queryFn: fetchStudentDashboard,
  });

  const allSkills =
    skillsQuery.data?.pages.flatMap((p) => p.data ?? []) ?? [];

  const skills = useMemo(() => {
    if (!category) return allSkills;
    const label =
      SKILL_CATEGORIES.find((c) => c.id === category)?.label ?? category;
    return allSkills.filter(
      (s) =>
        s.topic?.toLowerCase().includes(category.replace("-", " ")) ||
        s.topic?.toLowerCase().includes(label.toLowerCase()) ||
        s.heading?.toLowerCase().includes(category.replace("-", " "))
    );
  }, [allSkills, category]);

  const handleSearch = () => setSearchQuery(search.trim());

  const renderSkill = useCallback(
    ({ item }: { item: Skill }) => (
      <SkillCard
        skill={item}
        onPress={() => router.push(`/learn/skill/${item._id}`)}
        onReviewsPress={
          item.courseSlug && Number(item.price) > 0
            ? () => router.push(`/learn/course/${item.courseSlug}?tab=reviews`)
            : undefined
        }
      />
    ),
    [router]
  );

  const ListHeader = (
    <View>
      <View className="px-4 pt-2 pb-4">
        <Text className="text-2xl font-bold text-slate-900 dark:text-white">
          Learning Hub
        </Text>
        <Text className="text-slate-500 dark:text-slate-400 mt-1">
          Skills, courses, live classes & AI tutoring
        </Text>
      </View>

      <View className="flex-row mx-4 mb-4 bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
        {(["explore", "my-learning"] as LearnView[]).map((v) => (
          <Pressable
            key={v}
            onPress={() => setView(v)}
            className={`flex-1 py-2.5 rounded-lg items-center ${
              view === v ? "bg-white dark:bg-slate-700" : ""
            }`}
            style={view === v ? selectedSegmentShadow : undefined}
          >
            <Text
              className={`text-sm font-medium ${
                view === v
                  ? "text-brand-500"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              {v === "explore" ? "Explore" : "My Learning"}
            </Text>
          </Pressable>
        ))}
      </View>

      {view === "explore" ? (
        <>
          <InstructorAccessBar />
          <StreakCard
            streak={dashboardQuery.data?.streak}
            xp={dashboardQuery.data?.enrollments?.[0]?.enrollment?.progress ?? 0}
          />
          <View className="flex-row items-center mx-4 mb-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-600 px-3">
            <Ionicons name="search" size={18} color="#94A3B8" />
            <TextInput
              value={search}
              onChangeText={setSearch}
              onSubmitEditing={handleSearch}
              placeholder="Search skills..."
              placeholderTextColor="#94A3B8"
              returnKeyType="search"
              className="flex-1 py-3 px-3 text-slate-900 dark:text-white"
            />
            {search ? (
              <Pressable onPress={() => { setSearch(""); setSearchQuery(""); }}>
                <Ionicons name="close-circle" size={18} color="#94A3B8" />
              </Pressable>
            ) : null}
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 8, marginBottom: 12 }}
          >
            {[{ id: "all", label: "All" }, ...SKILL_CATEGORIES].map((item) => (
              <Pressable
                key={item.id}
                onPress={() =>
                  setCategory(item.id === "all" ? undefined : item.id)
                }
                className={`px-4 py-2 rounded-full border ${
                  (item.id === "all" && !category) || category === item.id
                    ? "bg-brand-500 border-brand-500"
                    : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600"
                }`}
              >
                <Text
                  className={`text-sm font-medium ${
                    (item.id === "all" && !category) || category === item.id
                      ? "text-white"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </>
      ) : (
        <View className="px-4 mb-4">
          <Pressable
            onPress={() => router.push("/learn/certificates")}
            className="flex-row items-center bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700"
          >
            <Ionicons name="ribbon" size={24} color="#0A66C2" />
            <Text className="ml-3 font-medium text-slate-900 dark:text-white flex-1">
              My Certificates
            </Text>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </Pressable>
        </View>
      )}
    </View>
  );

  if (view === "my-learning") {
    const enrollments = dashboardQuery.data?.enrollments ?? [];
    return (
      <TabScreenWrapper>
        <FlatList
          key="my-learning"
          data={enrollments}
          keyExtractor={(item) => item.enrollment._id}
          ListHeaderComponent={ListHeader}
          refreshControl={
            <RefreshControl
              refreshing={dashboardQuery.isRefetching}
              onRefresh={() => dashboardQuery.refetch()}
              tintColor="#0A66C2"
            />
          }
          ListEmptyComponent={
            dashboardQuery.isLoading ? (
              <ActivityIndicator className="py-12" color="#0A66C2" />
            ) : (
              <Text className="text-slate-400 text-center py-12 px-6">
                No enrolled courses yet. Explore skills to start learning!
              </Text>
            )
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() =>
                router.push(`/learn/course/${item.course.slug}`)
              }
              className="mx-4 mb-3 bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700 active:opacity-90"
            >
              <Text className="font-bold text-slate-900 dark:text-white">
                {item.course.title}
              </Text>
              <Text className="text-sm text-slate-500 mt-1">
                {getEnrollmentProgress(item.enrollment)}% complete
              </Text>
              <View className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full mt-3 overflow-hidden">
                <View
                  className="h-full bg-brand-500 rounded-full"
                  style={{ width: `${getEnrollmentProgress(item.enrollment)}%` }}
                />
              </View>
            </Pressable>
          )}
        />
      </TabScreenWrapper>
    );
  }

  return (
    <TabScreenWrapper>
      <FlatList
        key="explore"
        data={skills}
        keyExtractor={(item) => item._id}
        numColumns={2}
        columnWrapperStyle={{ paddingHorizontal: 16, justifyContent: "space-between" }}
        ListHeaderComponent={ListHeader}
        renderItem={renderSkill}
        refreshControl={
          <RefreshControl
            refreshing={skillsQuery.isRefetching && !skillsQuery.isLoading}
            onRefresh={() => skillsQuery.refetch()}
            tintColor="#0A66C2"
          />
        }
        onEndReached={() => {
          if (skillsQuery.hasNextPage && !skillsQuery.isFetchingNextPage) {
            skillsQuery.fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          skillsQuery.isFetchingNextPage ? (
            <ActivityIndicator className="py-6" color="#0A66C2" />
          ) : null
        }
        ListEmptyComponent={
          skillsQuery.isLoading ? (
            <ActivityIndicator className="py-12" color="#0A66C2" />
          ) : (
            <Text className="text-slate-400 text-center py-12">No skills found</Text>
          )
        }
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </TabScreenWrapper>
  );
}
