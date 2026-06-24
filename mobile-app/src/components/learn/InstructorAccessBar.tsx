import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/hooks/useAuth";
import { fetchInstructorAccessStatus } from "@/services/instructor.service";

export function InstructorAccessBar() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const statusQuery = useQuery({
    queryKey: ["instructor", "status"],
    queryFn: fetchInstructorAccessStatus,
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) return null;

  if (statusQuery.isLoading) {
    return (
      <View className="mx-4 mb-4 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
    );
  }

  const access = statusQuery.data;
  if (!access) return null;

  if (access.canAccessStudio) {
    return (
      <View className="mx-4 mb-4 flex-row gap-2">
        <Pressable
          onPress={() => router.push("/learn/studio")}
          className="flex-1 flex-row items-center justify-center gap-2 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800"
        >
          <Ionicons name="grid-outline" size={18} color="#0A66C2" />
          <Text className="text-brand-500 font-semibold text-sm">Instructor studio</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push("/learn/studio/create")}
          className="flex-1 flex-row items-center justify-center gap-2 py-3 rounded-xl bg-brand-500"
        >
          <Ionicons name="add" size={18} color="#fff" />
          <Text className="text-white font-semibold text-sm">Create program</Text>
        </Pressable>
      </View>
    );
  }

  if (access.status === "pending") {
    return (
      <View className="mx-4 mb-4 py-3 px-4 rounded-xl bg-brand-50 dark:bg-brand-900/30 border border-brand-200 dark:border-brand-800">
        <Text className="text-brand-600 dark:text-brand-300 text-sm font-medium text-center">
          Instructor application under admin review
        </Text>
      </View>
    );
  }

  return (
    <View className="mx-4 mb-4">
      <Pressable
        onPress={() => router.push("/learn/instructor-apply")}
        className="flex-row items-center justify-center gap-2 py-3 rounded-xl bg-brand-500"
      >
        <Ionicons name="school-outline" size={18} color="#fff" />
        <Text className="text-white font-semibold">Become an instructor</Text>
      </Pressable>
      {access.status === "rejected" && access.application?.rejectionReason ? (
        <Text className="text-xs text-red-500 mt-2 text-center">
          {access.application.rejectionReason}
        </Text>
      ) : null}
    </View>
  );
}
