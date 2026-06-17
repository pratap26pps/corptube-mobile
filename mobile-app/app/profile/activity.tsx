import { View, Text, ScrollView, ActivityIndicator } from "react-native";
import { Stack } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { fetchActivitySummary, fetchActivityHistory } from "@/services/activity.service";
import { PROFILE_QUERY_KEYS } from "@/constants/profile";
import type { ActivityDay, ActivityHistoryItem } from "@/types/profile";

function formatChartDate(dateStr: string) {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

export default function ActivityScreen() {
  const { user } = useAuth();
  const userId = user?._id ?? user?.id;

  const summaryQuery = useQuery({
    queryKey: PROFILE_QUERY_KEYS.activity(userId ?? "", 30),
    queryFn: () => fetchActivitySummary(userId!, 30),
    enabled: !!userId,
  });

  const historyQuery = useQuery({
    queryKey: PROFILE_QUERY_KEYS.activityHistory(90),
    queryFn: () => fetchActivityHistory(90),
    enabled: !!userId,
  });

  const summary = summaryQuery.data;
  const daily = summary?.daily ?? [];
  const maxSeconds = Math.max(
    ...daily.map((d: ActivityDay) => d.activeSeconds || 0),
    1
  );
  const history = historyQuery.data ?? [];

  return (
    <>
      <Stack.Screen options={{ title: "Activity", headerShown: true }} />
      <ScrollView
        className="flex-1 bg-slate-50 dark:bg-brand-900"
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      >
        {summaryQuery.isLoading ? (
          <ActivityIndicator color="#0A66C2" className="mt-12" />
        ) : (
          <>
            <View className="flex-row gap-3 mb-6">
              <View className="flex-1 bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
                <Text className="text-xs text-slate-400">Today</Text>
                <Text className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                  {summary?.today?.formatted ?? "<1m"}
                </Text>
              </View>
              <View className="flex-1 bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
                <Text className="text-xs text-slate-400">Last 30 days</Text>
                <Text className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                  {summary?.totalFormatted ?? "<1m"}
                </Text>
              </View>
              <View className="flex-1 bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
                <Text className="text-xs text-slate-400">Streak</Text>
                <Text className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                  {summary?.streakDays ?? 0}d
                </Text>
              </View>
            </View>

            <View className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700 mb-6">
              <Text className="font-semibold text-slate-900 dark:text-white mb-4">
                Last 30 days
              </Text>
              <View className="flex-row items-end gap-1 h-32">
                {daily.map((day: ActivityDay) => {
                  const pct = Math.max(
                    6,
                    Math.round(((day.activeSeconds || 0) / maxSeconds) * 100)
                  );
                  return (
                    <View key={day.date} className="flex-1 items-center">
                      <Text className="text-[9px] text-slate-400 mb-1">
                        {day.formatted}
                      </Text>
                      <View
                        className="w-full rounded-t-md bg-brand-500"
                        style={{ height: `${pct}%`, minHeight: 4 }}
                      />
                      <Text className="text-[8px] text-slate-400 mt-1 text-center">
                        {formatChartDate(day.date)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>

            <View className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700">
              <Text className="font-semibold text-slate-900 dark:text-white mb-3">
                Date-wise history
              </Text>
              {historyQuery.isLoading ? (
                <ActivityIndicator color="#0A66C2" />
              ) : history.length === 0 ? (
                <Text className="text-slate-400 text-sm">
                  No activity recorded yet. Browse the platform to start tracking.
                </Text>
              ) : (
                history.map((row: ActivityHistoryItem) => (
                  <View
                    key={row.date}
                    className="flex-row items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700"
                  >
                    <Text className="text-slate-900 dark:text-white">
                      {formatChartDate(row.date)}
                    </Text>
                    <Text className="text-slate-500 text-sm">
                      {row.formatted ??
                        `${Math.round((row.activeSeconds || 0) / 60)}m`}
                    </Text>
                  </View>
                ))
              )}
            </View>
          </>
        )}
      </ScrollView>
    </>
  );
}
