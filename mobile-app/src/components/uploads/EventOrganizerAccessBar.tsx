import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/hooks/useAuth";
import { fetchEventOrganizerAccessStatus } from "@/services/eventOrganizer.service";

export function EventOrganizerAccessBar() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const statusQuery = useQuery({
    queryKey: ["eventOrganizer", "status"],
    queryFn: fetchEventOrganizerAccessStatus,
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) return null;

  if (statusQuery.isLoading) {
    return (
      <View className="mb-4 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
    );
  }

  const access = statusQuery.data;
  if (!access) return null;

  const pending = access.pendingApplication;

  return (
    <View className="mb-4">
      {pending ? (
        <View className="mb-2 py-3 px-4 rounded-xl bg-brand-50 dark:bg-brand-900/30 border border-brand-200 dark:border-brand-800">
          <Text className="text-brand-600 dark:text-brand-300 text-sm font-medium text-center">
            Event proposal under admin review
          </Text>
        </View>
      ) : null}
      <Pressable
        onPress={() => router.push("/profile/uploads/event")}
        className="flex-row items-center justify-center gap-2 py-3 rounded-xl bg-brand-500"
      >
        <Ionicons name="calendar-outline" size={18} color="#fff" />
        <Text className="text-white font-semibold">
          {pending ? "View event proposals" : "Propose an event"}
        </Text>
      </Pressable>
    </View>
  );
}
