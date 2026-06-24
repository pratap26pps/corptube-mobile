import { View, Text, ScrollView, Pressable, ActivityIndicator, RefreshControl } from "react-native";
import { Stack, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { fetchInstructorAccessStatus, fetchInstructorStudio } from "@/services/instructor.service";
import { Button } from "@/components/ui/Button";

export default function InstructorStudioScreen() {
  const router = useRouter();

  const accessQuery = useQuery({
    queryKey: ["instructor", "status"],
    queryFn: fetchInstructorAccessStatus,
  });

  const studioQuery = useQuery({
    queryKey: ["instructor", "studio"],
    queryFn: fetchInstructorStudio,
    enabled: accessQuery.data?.canAccessStudio === true,
  });

  const access = accessQuery.data;
  const studio = studioQuery.data;

  if (accessQuery.isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-brand-900">
        <ActivityIndicator color="#0A66C2" />
      </View>
    );
  }

  if (!access?.canAccessStudio) {
    return (
      <>
        <Stack.Screen options={{ title: "Instructor Studio", headerShown: true }} />
        <View className="flex-1 px-6 justify-center bg-slate-50 dark:bg-brand-900">
          <Text className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            Instructor access required
          </Text>
          <Text className="text-slate-500 mb-6">
            {access?.status === "pending"
              ? "Your application is under review."
              : "Apply to become an instructor to manage programs here."}
          </Text>
          {access?.status !== "pending" ? (
            <Button title="Become an instructor" onPress={() => router.push("/learn/instructor-apply")} />
          ) : null}
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: "Instructor Studio", headerShown: true }} />
      <ScrollView
        className="flex-1 bg-slate-50 dark:bg-brand-900"
        refreshControl={
          <RefreshControl
            refreshing={studioQuery.isRefetching}
            onRefresh={() => studioQuery.refetch()}
            tintColor="#0A66C2"
          />
        }
      >
        <View className="p-4">
          <View className="flex-row gap-3 mb-6">
            <View className="flex-1 bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
              <Text className="text-2xl font-bold text-slate-900 dark:text-white">
                {studio?.programs?.length ?? 0}
              </Text>
              <Text className="text-slate-500 text-sm">Programs</Text>
            </View>
            <View className="flex-1 bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
              <Text className="text-2xl font-bold text-slate-900 dark:text-white">
                {studio?.stats?.totalEnrollments ?? 0}
              </Text>
              <Text className="text-slate-500 text-sm">Enrollments</Text>
            </View>
          </View>

          <Button
            title="Create program"
            onPress={() => router.push("/learn/studio/create")}
            className="mb-6"
          />

          <Text className="text-sm font-semibold text-slate-500 uppercase mb-3">
            Your programs
          </Text>
          {studioQuery.isLoading ? (
            <ActivityIndicator color="#0A66C2" />
          ) : (studio?.programs?.length ?? 0) === 0 ? (
            <Text className="text-slate-400">No programs yet. Create your first one.</Text>
          ) : (
            studio?.programs?.map((program) => (
              <Pressable
                key={program._id}
                onPress={() =>
                  program.slug
                    ? router.push(`/learn/course/${program.slug}`)
                    : undefined
                }
                className="mb-3 bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700 flex-row items-center justify-between"
              >
                <View className="flex-1 mr-3">
                  <Text className="font-semibold text-slate-900 dark:text-white">
                    {program.title}
                  </Text>
                  <Text className="text-xs text-slate-400 mt-1">/{program.slug}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>
    </>
  );
}
