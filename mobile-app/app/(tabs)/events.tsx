import { useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { EventCard } from "@/components/events/EventCard";
import { fetchEvents } from "@/services/events.service";
import { EVENTS_QUERY_KEYS } from "@/constants/events";
import { TabScreenWrapper } from "@/components/navigation/TabScreenWrapper";
import type { CorpEvent } from "@/types/events";

export default function EventsScreen() {
  const router = useRouter();

  const eventsQuery = useInfiniteQuery({
    queryKey: EVENTS_QUERY_KEYS.list(true),
    queryFn: ({ pageParam }) => fetchEvents({ page: pageParam, limit: 12 }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.pagination?.hasMore ? (last.pagination.page ?? 1) + 1 : undefined,
  });

  const events =
    eventsQuery.data?.pages.flatMap((p) => p.data ?? []) ?? [];

  const renderEvent = useCallback(
    ({ item }: { item: CorpEvent }) => (
      <EventCard
        event={item}
        onPress={() => router.push(`/events/${item.slug}`)}
      />
    ),
    [router]
  );

  return (
    <TabScreenWrapper>
      <View className="flex-row items-center justify-between px-4 pt-2 pb-3">
        <View>
          <Text className="text-2xl font-bold text-slate-900 dark:text-white">
            Events
          </Text>
          <Text className="text-slate-500 mt-1">Discover & register</Text>
        </View>
        <Pressable
          onPress={() => router.push("/events/checkin")}
          className="flex-row items-center px-3 py-2 bg-brand-50 dark:bg-slate-800 rounded-xl border border-brand-100"
        >
          <Ionicons name="ticket-outline" size={18} color="#0A66C2" />
          <Text className="text-brand-500 font-medium text-sm ml-1.5">
            My Tickets
          </Text>
        </Pressable>
      </View>

      <FlatList
        data={events}
        keyExtractor={(item) => item._id}
        renderItem={renderEvent}
        refreshControl={
          <RefreshControl
            refreshing={eventsQuery.isRefetching && !eventsQuery.isLoading}
            onRefresh={() => eventsQuery.refetch()}
            tintColor="#0A66C2"
          />
        }
        onEndReached={() => {
          if (eventsQuery.hasNextPage && !eventsQuery.isFetchingNextPage) {
            eventsQuery.fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          eventsQuery.isFetchingNextPage ? (
            <ActivityIndicator className="py-6" color="#0A66C2" />
          ) : null
        }
        ListEmptyComponent={
          eventsQuery.isLoading ? (
            <ActivityIndicator className="py-12" color="#0A66C2" />
          ) : (
            <View className="items-center py-16 px-6">
              <Ionicons name="calendar-outline" size={48} color="#94A3B8" />
              <Text className="text-slate-400 text-center mt-4">
                No upcoming events right now. Check back soon!
              </Text>
            </View>
          )
        }
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </TabScreenWrapper>
  );
}
