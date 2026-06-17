import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { Stack } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { MonetizationLockedBanner } from "@/components/monetization/MonetizationLockedBanner";
import { MoneyStatCard } from "@/components/monetization/MoneyStatCard";
import {
  fetchMonetizationStatus,
  fetchWithdrawals,
  requestWithdrawal,
} from "@/services/monetization.service";
import {
  MONETIZATION_QUERY_KEYS,
  WITHDRAWAL_STATUS_COLORS,
} from "@/constants/monetization";
import { formatInrFromPaise } from "@/utils/formatMoney";
import type { WithdrawalItem } from "@/types/monetization";

export default function WithdrawalsScreen() {
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);

  const statusQuery = useQuery({
    queryKey: MONETIZATION_QUERY_KEYS.status,
    queryFn: fetchMonetizationStatus,
  });

  const withdrawalsQuery = useQuery({
    queryKey: MONETIZATION_QUERY_KEYS.withdrawals,
    queryFn: fetchWithdrawals,
    enabled: !!statusQuery.data?.isEligible,
  });

  const withdrawMutation = useMutation({
    mutationFn: (paise: number) => requestWithdrawal(paise),
    onSuccess: () => {
      setAmount("");
      setError(null);
      queryClient.invalidateQueries({ queryKey: MONETIZATION_QUERY_KEYS.withdrawals });
      queryClient.invalidateQueries({ queryKey: MONETIZATION_QUERY_KEYS.status });
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "Withdrawal failed");
    },
  });

  const status = statusQuery.data;
  const data = withdrawalsQuery.data;
  const minPaise = data?.minWithdrawalPaise ?? status?.minWithdrawalPaise ?? 50000;
  const minRupees = minPaise / 100;
  const availablePaise =
    data?.availableBalancePaise ?? status?.earnings?.availableBalancePaise ?? 0;
  const canWithdraw = data?.canWithdraw ?? status?.canWithdraw;

  return (
    <>
      <Stack.Screen options={{ title: "Withdrawals", headerShown: true }} />
      <ScrollView
        className="flex-1 bg-slate-50 dark:bg-brand-900"
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        refreshControl={
          <RefreshControl
            refreshing={withdrawalsQuery.isRefetching}
            onRefresh={() => {
              statusQuery.refetch();
              withdrawalsQuery.refetch();
            }}
            tintColor="#0A66C2"
          />
        }
      >
        {statusQuery.isLoading ? (
          <ActivityIndicator color="#0A66C2" className="mt-12" />
        ) : (
          <>
            {status && !status.isEligible ? (
              <MonetizationLockedBanner status={status} />
            ) : (
              <>
                <Text className="text-sm text-slate-500 mb-4">
                  Minimum withdrawal: ₹{minRupees}. Requests are reviewed by admin.
                </Text>

                {status?.locks?.withdrawals && status.isEligible ? (
                  <View className="bg-amber-50 rounded-xl p-4 mb-4 border border-amber-200">
                    <Text className="text-sm text-amber-800">
                      Bank account verification must be approved before withdrawals.
                    </Text>
                  </View>
                ) : null}

                <View className="flex-row gap-3 mb-4">
                  <MoneyStatCard
                    label="Available"
                    value={formatInrFromPaise(availablePaise)}
                  />
                  <MoneyStatCard label="Minimum" value={`₹${minRupees}`} />
                </View>

                {canWithdraw ? (
                  <View className="bg-white dark:bg-slate-800 rounded-2xl p-4 mb-6 border border-slate-100 dark:border-slate-700">
                    <Input
                      label={`Amount (INR, min ₹${minRupees})`}
                      value={amount}
                      onChangeText={setAmount}
                      keyboardType="number-pad"
                      placeholder="Enter amount"
                    />
                    {error ? <AlertBanner message={error} /> : null}
                    <Button
                      title="Request withdrawal"
                      onPress={() =>
                        withdrawMutation.mutate(Math.round(Number(amount) * 100))
                      }
                      loading={withdrawMutation.isPending}
                      disabled={!amount || Number(amount) < minRupees}
                    />
                  </View>
                ) : null}

                <Text className="font-semibold text-slate-900 dark:text-white mb-3">
                  History
                </Text>
                {(data?.history ?? []).length === 0 ? (
                  <Text className="text-slate-400 text-sm">No withdrawal requests yet.</Text>
                ) : (
                  data!.history.map((row: WithdrawalItem) => (
                    <View
                      key={row._id}
                      className="bg-white dark:bg-slate-800 rounded-xl p-4 mb-2 border border-slate-100 dark:border-slate-700"
                    >
                      <View className="flex-row justify-between items-center">
                        <Text className="font-semibold text-slate-900 dark:text-white">
                          {formatInrFromPaise(row.amountPaise)}
                        </Text>
                        <Text
                          className="text-sm font-medium capitalize"
                          style={{
                            color:
                              WITHDRAWAL_STATUS_COLORS[row.status] ?? "#64748B",
                          }}
                        >
                          {row.status}
                        </Text>
                      </View>
                      <Text className="text-xs text-slate-400 mt-1">
                        {new Date(row.createdAt).toLocaleString("en-IN")}
                      </Text>
                      {row.rejectionReason ? (
                        <Text className="text-xs text-red-500 mt-1">
                          {row.rejectionReason}
                        </Text>
                      ) : null}
                    </View>
                  ))
                )}
              </>
            )}
          </>
        )}
      </ScrollView>
    </>
  );
}
