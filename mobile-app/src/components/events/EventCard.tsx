import { View, Text, Pressable } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import type { CorpEvent } from "@/types/events";
import {
  isEventSoldOut,
  isRegistrationClosed,
  formatEventDateTime,
} from "@/utils/eventRegistration";

function formatEventDate(iso: string) {
  return formatEventDateTime(iso);
}

interface EventCardProps {
  event: CorpEvent;
  onPress: () => void;
}

export function EventCard({ event, onPress }: EventCardProps) {
  const soldOut = isEventSoldOut(event.tiers);
  const registrationClosed = isRegistrationClosed(event);

  return (
    <Pressable
      onPress={onPress}
      className="mx-4 mb-4 bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-700 active:opacity-90"
    >
      {event.imageUrl ? (
        <Image
          source={{ uri: event.imageUrl }}
          style={{ width: "100%", height: 140 }}
          contentFit="cover"
        />
      ) : (
        <View className="h-36 bg-brand-500/20 items-center justify-center">
          <Ionicons name="calendar" size={40} color="#0A66C2" />
        </View>
      )}
      <View className="p-4">
        <View className="flex-row flex-wrap gap-2 mb-2">
          {event.type ? (
            <View className="px-2 py-0.5 bg-brand-50 rounded-full">
              <Text className="text-xs font-medium text-brand-600 capitalize">
                {event.type}
              </Text>
            </View>
          ) : null}
          {event.city ? (
            <View className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 rounded-full">
              <Text className="text-xs text-slate-600 dark:text-slate-300">
                {event.city}
              </Text>
            </View>
          ) : null}
          {soldOut ? (
            <View className="px-2 py-0.5 bg-red-50 dark:bg-red-900/30 rounded-full">
              <Text className="text-xs font-medium text-red-600 dark:text-red-300">
                Sold out
              </Text>
            </View>
          ) : registrationClosed ? (
            <View className="px-2 py-0.5 bg-amber-50 dark:bg-amber-900/30 rounded-full">
              <Text className="text-xs font-medium text-amber-700 dark:text-amber-300">
                Registration closed
              </Text>
            </View>
          ) : null}
        </View>
        <Text className="font-bold text-slate-900 dark:text-white text-lg">
          {event.title}
        </Text>
        <View className="flex-row items-center mt-2">
          <Ionicons name="time-outline" size={14} color="#94A3B8" />
          <Text className="text-sm text-slate-500 ml-1">
            {formatEventDate(event.startAt)}
          </Text>
        </View>
        {event.venue ? (
          <View className="flex-row items-center mt-1">
            <Ionicons name="location-outline" size={14} color="#94A3B8" />
            <Text className="text-sm text-slate-500 ml-1" numberOfLines={1}>
              {event.venue}
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}
