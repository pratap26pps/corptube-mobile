import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { ActivityDay } from "@/types/profile";

const CHART_HEIGHT = 40;

interface ActivityMiniChartProps {
  daily: ActivityDay[];
  todayLabel?: string;
  streakDays?: number;
  onPress?: () => void;
}

export function ActivityMiniChart({
  daily,
  todayLabel,
  streakDays,
  onPress,
}: ActivityMiniChartProps) {
  const days = daily.slice(-7);
  const maxSeconds = Math.max(...days.map((d) => d.activeSeconds || 0), 1);

  const content = (
    <View className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 overflow-hidden">
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center">
          <View className="w-8 h-8 rounded-full bg-brand-50 dark:bg-brand-900/40 items-center justify-center">
            <Ionicons name="time-outline" size={16} color="#0A66C2" />
          </View>
          <View className="ml-2.5">
            <Text className="text-sm font-semibold text-slate-900 dark:text-white">
              Activity
            </Text>
            {streakDays ? (
              <Text className="text-xs text-brand-600 mt-0.5">
                {streakDays} day streak
              </Text>
            ) : null}
          </View>
        </View>
        {onPress ? (
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        ) : null}
      </View>

      <View className="flex-row items-baseline mb-3">
        <Text className="text-2xl font-bold text-slate-900 dark:text-white">
          {todayLabel ?? "<1m"}
        </Text>
        <Text className="text-sm text-slate-500 ml-2">today</Text>
      </View>

      <View
        className="flex-row items-end justify-between gap-1.5"
        style={{ height: CHART_HEIGHT }}
      >
        {days.map((day) => {
          const barHeight = Math.max(
            4,
            Math.round(((day.activeSeconds || 0) / maxSeconds) * CHART_HEIGHT)
          );

          return (
            <View key={day.date} className="flex-1 items-center justify-end h-full">
              <View
                className="w-full rounded-md bg-brand-500"
                style={{ height: barHeight }}
              />
            </View>
          );
        })}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} className="active:opacity-90">
        {content}
      </Pressable>
    );
  }

  return content;
}
