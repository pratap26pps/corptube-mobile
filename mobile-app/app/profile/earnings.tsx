import { View, Text, ScrollView, ActivityIndicator, RefreshControl } from "react-native";
import { Stack } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { MonetizationLockedBanner } from "@/components/monetization/MonetizationLockedBanner";
import { MoneyStatCard } from "@/components/monetization/MoneyStatCard";
import {
  fetchMonetizationStatus,
  fetchEarningsDashboard,
  fetchPlatformSettings,
} from "@/services/monetization.service";
import { MONETIZATION_QUERY_KEYS, SOURCE_LABELS } from "@/constants/monetization";
import { formatInrFromPaise } from "@/utils/formatMoney";
import type { EarningsHistoryItem } from "@/types/monetization";

function formatSoldTime(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function EarningsScreen() {
  const statusQuery = useQuery({
    queryKey: MONETIZATION_QUERY_KEYS.status,
    queryFn: fetchMonetizationStatus,
  });

  const earningsQuery = useQuery({
    queryKey: MONETIZATION_QUERY_KEYS.earnings,
    queryFn: fetchEarningsDashboard,
    enabled: !statusQuery.data?.locks?.earningsDashboard,
  });

  const platformSettingsQuery = useQuery({
    queryKey: MONETIZATION_QUERY_KEYS.platformSettings,
    queryFn: fetchPlatformSettings,
  });

  const status = statusQuery.data;
  const summary = earningsQuery.data?.summary ?? status?.earnings ?? {};
  const history = earningsQuery.data?.history ?? [];
  const feePercent =
    earningsQuery.data?.platformFeePercent ??
    status?.platformFeePercent ??
    platformSettingsQuery.data?.platformFeePercent ??
    2;

  const isLoading = statusQuery.isLoading;

  return (
    <>
      <Stack.Screen options={{ title: "Earnings", headerShown: true }} />
      <ScrollView
        className="flex-1 bg-slate-50 dark:bg-brand-900"
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        refreshControl={
          <RefreshControl
            refreshing={statusQuery.isRefetching || earningsQuery.isRefetching}
            onRefresh={() => {
              statusQuery.refetch();
              earningsQuery.refetch();
              platformSettingsQuery.refetch();
            }}
            tintColor="#0A66C2"
          />
        }
      >
        {isLoading ? (
          <ActivityIndicator color="#0A66C2" className="mt-12" />
        ) : (
          <>
            {status && !status.isEligible ? (
              <MonetizationLockedBanner status={status} />
            ) : null}

            {status?.locks?.earningsDashboard ? (
              <MonetizationLockedBanner status={status} />
            ) : (
              <>
                <Text className="text-sm text-slate-500 mb-4">
                  Platform fee: {feePercent}% deducted before payouts.
                </Text>

                <View className="flex-row flex-wrap justify-between">
                  <MoneyStatCard
                    label="Total revenue"
                    value={formatInrFromPaise(summary.grossRevenuePaise)}
                  />
                  <MoneyStatCard
                    label="Net earnings"
                    value={formatInrFromPaise(summary.netEarningsPaise)}
                  />
                  <MoneyStatCard
                    label="Available"
                    value={formatInrFromPaise(summary.availableBalancePaise)}
                  />
                  <MoneyStatCard
                    label="Withdrawn"
                    value={formatInrFromPaise(summary.withdrawnPaise)}
                  />
                </View>

                {summary.bySource && Object.keys(summary.bySource).length > 0 ? (
                  <View className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700 mb-4">
                    <Text className="font-semibold text-slate-900 dark:text-white mb-3">
                      Revenue by source
                    </Text>
                    {Object.entries(summary.bySource).map(([key, amount]) => (
                      <View
                        key={key}
                        className="flex-row justify-between py-2 border-b border-slate-100 dark:border-slate-700"
                      >
                        <Text className="text-slate-500 text-sm">
                          {SOURCE_LABELS[key] ?? key}
                        </Text>
                        <Text className="font-medium text-slate-900 dark:text-white">
                          {formatInrFromPaise(amount as number)}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : null}

                <View className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700">
                  <Text className="font-semibold text-slate-900 dark:text-white mb-3">
                    Transaction history
                  </Text>
                  {history.length === 0 ? (
                    <Text className="text-slate-400 text-sm">No earnings recorded yet.</Text>
                  ) : (
                    history.map((row: EarningsHistoryItem) => (
                      <View
                        key={row._id}
                        className="py-3 border-b border-slate-100 dark:border-slate-700"
                      >
                        <View className="flex-row justify-between">
                          <Text className="text-slate-900 dark:text-white font-medium flex-1 mr-2">
                            {row.description ??
                              SOURCE_LABELS[row.source ?? ""] ??
                              row.source}
                          </Text>
                          <Text className="font-semibold text-emerald-600">
                            {formatInrFromPaise(row.netPaise ?? row.grossPaise)}
                          </Text>
                        </View>
                        <Text className="text-xs text-slate-400 mt-1">
                          {formatSoldTime(row.createdAt)}
                        </Text>
                      </View>
                    ))
                  )}
                </View>
              </>
            )}
          </>
        )}
      </ScrollView>
    </>
  );
}
