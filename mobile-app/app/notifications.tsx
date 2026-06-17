import { useMemo } from "react";
import {
  View,
  Text,
  SectionList,
  ActivityIndicator,
  Pressable,
  RefreshControl,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { NotificationRow } from "@/components/notifications/NotificationRow";
import {
  fetchNotifications,
  markNotificationsRead,
} from "@/services/notifications.service";
import { NOTIFICATION_QUERY_KEYS } from "@/constants/notifications";
import {
  groupNotificationsByDate,
  mapNotificationLinkToRoute,
} from "@/utils/notificationNavigation";
import type { AppNotification } from "@/types/notifications";

export default function NotificationsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const notificationsQuery = useQuery({
    queryKey: NOTIFICATION_QUERY_KEYS.list(),
    queryFn: () => fetchNotifications({ limit: 50 }),
  });

  const markReadMutation = useMutation({
    mutationFn: markNotificationsRead,
    onSuccess: (result) => {
      queryClient.setQueryData(NOTIFICATION_QUERY_KEYS.unreadCount, result.unreadCount);
      queryClient.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEYS.list() });
    },
  });

  const sections = useMemo(
    (): { title: string; data: AppNotification[] }[] =>
      groupNotificationsByDate(notificationsQuery.data?.notifications ?? []),
    [notificationsQuery.data]
  );

  const unreadCount = notificationsQuery.data?.unreadCount ?? 0;

  async function handleOpen(notification: AppNotification) {
    if (!notification.read) {
      await markReadMutation.mutateAsync({ ids: [notification._id] });
    }
    const route = mapNotificationLinkToRoute(notification.link);
    if (route) router.push(route as never);
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: "Notifications",
          headerShown: true,
          headerBackTitle: "Back",
        }}
      />
      <View className="flex-1 bg-slate-50 dark:bg-brand-900">
        <View className="flex-row items-center justify-between px-4 py-3 bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700">
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-xl bg-brand-50 items-center justify-center">
              <Ionicons name="notifications" size={20} color="#0A66C2" />
            </View>
            <View className="ml-3">
              <Text className="font-semibold text-slate-900 dark:text-white">
                Inbox
              </Text>
              <Text className="text-sm text-slate-500">
                {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
              </Text>
            </View>
          </View>
          {unreadCount > 0 ? (
            <Pressable
              onPress={() => markReadMutation.mutate({ all: true })}
              disabled={markReadMutation.isPending}
            >
              <Text className="text-brand-500 font-medium text-sm">
                Mark all read
              </Text>
            </Pressable>
          ) : null}
        </View>

        {notificationsQuery.isLoading ? (
          <ActivityIndicator className="mt-12" color="#0A66C2" />
        ) : (
          <SectionList
            sections={sections}
            keyExtractor={(item) => item._id}
            refreshControl={
              <RefreshControl
                refreshing={notificationsQuery.isRefetching}
                onRefresh={() => notificationsQuery.refetch()}
                tintColor="#0A66C2"
              />
            }
            renderSectionHeader={({ section: { title } }) => (
              <Text className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wide bg-slate-50 dark:bg-brand-900">
                {title}
              </Text>
            )}
            renderItem={({ item }) => (
              <NotificationRow
                notification={item}
                onPress={() => handleOpen(item)}
              />
            )}
            ListEmptyComponent={
              <View className="items-center py-16 px-6">
                <Ionicons name="notifications-off-outline" size={48} color="#94A3B8" />
                <Text className="text-slate-400 text-center mt-4">
                  No notifications yet. Messages and activity from people you follow will appear here.
                </Text>
              </View>
            }
            contentContainerStyle={
              sections.length === 0 ? { flex: 1 } : { paddingBottom: 32 }
            }
            stickySectionHeadersEnabled={false}
          />
        )}
      </View>
    </>
  );
}
