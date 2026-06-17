import { Pressable, View, Text } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { fetchUnreadCount } from "@/services/notifications.service";
import { NOTIFICATION_QUERY_KEYS } from "@/constants/notifications";
import { useAuth } from "@/hooks/useAuth";

export function NotificationBell() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const { data: unreadCount = 0 } = useQuery({
    queryKey: NOTIFICATION_QUERY_KEYS.unreadCount,
    queryFn: fetchUnreadCount,
    enabled: isAuthenticated,
    refetchInterval: 60_000,
    staleTime: 30_000,
  });

  return (
    <Pressable
      onPress={() => router.push("/notifications")}
      className="mr-3 p-1"
      hitSlop={8}
      accessibilityLabel="Notifications"
    >
      <Ionicons name="notifications-outline" size={24} color="#0A66C2" />
      {unreadCount > 0 ? (
        <View className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-red-500 items-center justify-center px-1">
          <Text className="text-white text-[10px] font-bold">
            {unreadCount > 99 ? "99+" : unreadCount}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
