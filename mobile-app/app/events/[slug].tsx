import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Pressable,
  Linking,
} from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { fetchEventBySlug } from "@/services/events.service";
import { EVENTS_QUERY_KEYS } from "@/constants/events";
import { DetailScreenHeader } from "@/components/navigation/DetailScreenHeader";
import { EventTicketPanel } from "@/components/events/EventTicketPanel";
import { AlertBanner } from "@/components/ui/AlertBanner";
import type { EventSponsor } from "@/types/events";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function EventDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();

  const { data: event, isLoading, error: loadError } = useQuery({
    queryKey: EVENTS_QUERY_KEYS.detail(slug ?? ""),
    queryFn: () => fetchEventBySlug(slug!),
    enabled: !!slug,
  });

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-brand-900">
        <ActivityIndicator size="large" color="#0A66C2" />
      </View>
    );
  }

  if (loadError || !event) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-brand-900 px-6">
        <AlertBanner message="Event not found" />
        <Pressable onPress={() => router.back()} className="mt-4">
          <Text className="text-brand-500 font-medium">Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-50 dark:bg-brand-900">
      <DetailScreenHeader />

      <ScrollView className="flex-1" bounces={false}>
        <View className="relative bg-slate-900">
          {event.imageUrl ? (
            <Image
              source={{ uri: event.imageUrl }}
              style={{ width: "100%", height: 260 }}
              contentFit="cover"
            />
          ) : (
            <View className="h-[260px] bg-slate-800 items-center justify-center">
              <Ionicons name="calendar-outline" size={48} color="#64748B" />
            </View>
          )}
        </View>

        <View className="p-4">
          <View className="flex-row flex-wrap gap-2 mb-3">
            {event.type ? (
              <View className="px-2 py-1 bg-brand-50 dark:bg-brand-900/40 rounded-full">
                <Text className="text-xs font-medium text-brand-600 capitalize">
                  {event.type}
                </Text>
              </View>
            ) : null}
            {event.city ? (
              <View className="px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded-full">
                <Text className="text-xs text-slate-600 dark:text-slate-300">
                  {event.city}
                </Text>
              </View>
            ) : null}
          </View>

          <Text className="text-2xl font-bold text-slate-900 dark:text-white">
            {event.title}
          </Text>
          {event.description ? (
            <Text className="text-slate-600 dark:text-slate-300 mt-3 leading-6">
              {event.description}
            </Text>
          ) : null}

          <View className="flex-row gap-3 mt-4">
            <View className="flex-1 bg-white dark:bg-slate-800 rounded-xl p-3 border border-slate-100 dark:border-slate-700">
              <Text className="text-xs text-slate-400">Starts</Text>
              <Text className="font-medium text-slate-900 dark:text-white mt-1">
                {formatDate(event.startAt)}
              </Text>
            </View>
            {event.venue ? (
              <View className="flex-1 bg-white dark:bg-slate-800 rounded-xl p-3 border border-slate-100 dark:border-slate-700">
                <Text className="text-xs text-slate-400">Venue</Text>
                <Text
                  className="font-medium text-slate-900 dark:text-white mt-1"
                  numberOfLines={2}
                >
                  {event.venue}
                </Text>
              </View>
            ) : null}
          </View>

          {event.virtualUrl ? (
            <Pressable
              onPress={() => Linking.openURL(event.virtualUrl!)}
              className="flex-row items-center mt-3 py-2"
            >
              <Ionicons name="videocam-outline" size={18} color="#0A66C2" />
              <Text className="text-brand-500 font-medium ml-2">Join online</Text>
            </Pressable>
          ) : null}

          <View className="bg-white dark:bg-slate-800 rounded-2xl p-4 mt-4 border border-slate-100 dark:border-slate-700">
            <EventTicketPanel event={event} />
          </View>

          {(event.sponsors ?? []).length > 0 ? (
            <View className="mt-6 mb-8">
              <Text className="font-semibold text-slate-900 dark:text-white mb-3">
                Sponsors
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {event.sponsors!.map((s: EventSponsor) => (
                  <View
                    key={s._id}
                    className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 rounded-full"
                  >
                    <Text className="text-sm text-slate-600 dark:text-slate-300 capitalize">
                      {s.tier}: {s.name}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <View className="h-8" />
          )}
        </View>
      </ScrollView>
    </View>
  );
}
