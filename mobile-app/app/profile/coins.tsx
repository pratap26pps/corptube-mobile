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
import { Ionicons } from "@expo/vector-icons";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { fetchCorpCoins, redeemCorpCoins } from "@/services/monetization.service";
import { MONETIZATION_QUERY_KEYS } from "@/constants/monetization";
import type { CorpCoinClaim, CorpCoinTransaction } from "@/types/monetization";
import { useAppDispatch } from "@/store";
import { fetchCurrentUser } from "@/store/slices/authSlice";

const TX_LABELS: Record<string, string> = {
  engagement_likes: "Likes milestone",
  engagement_comments: "Comments milestone",
  redeem: "Redeemed to cash",
  redeem_gift: "CorpTube gift",
  redeem_tshirt: "CorpTube T-shirt",
  course_discount: "Course discount",
};

export default function CorpCoinsScreen() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const [coins, setCoins] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: MONETIZATION_QUERY_KEYS.corpCoins,
    queryFn: fetchCorpCoins,
  });

  const redeemMutation = useMutation({
    mutationFn: (amount: number) => redeemCorpCoins(amount),
    onSuccess: (res) => {
      setSuccess(res.message ?? "CorpCoins redeemed");
      setCoins("");
      setError(null);
      queryClient.invalidateQueries({ queryKey: MONETIZATION_QUERY_KEYS.corpCoins });
      dispatch(fetchCurrentUser());
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "Redeem failed");
      setSuccess(null);
    },
  });

  const balance = data?.totalCoins ?? 0;
  const minRedeem = data?.settings?.minCoinsToRedeem ?? 100;
  const rupeesPerCoin = data?.settings?.rupeesPerCoin ?? 0;

  return (
    <>
      <Stack.Screen options={{ title: "CorpCoins", headerShown: true }} />
      <ScrollView
        className="flex-1 bg-slate-50 dark:bg-brand-900"
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} tintColor="#0A66C2" />
        }
      >
        {isLoading ? (
          <ActivityIndicator color="#0A66C2" className="mt-12" />
        ) : (
          <>
            <View className="bg-amber-50 dark:bg-amber-950/30 rounded-2xl p-5 border border-amber-200 dark:border-amber-900/40 items-center mb-6">
              <Ionicons name="logo-bitcoin" size={36} color="#F59E0B" />
              <Text className="text-4xl font-bold text-amber-600 mt-2">{balance}</Text>
              <Text className="text-slate-600 dark:text-slate-300 mt-1">CorpCoins balance</Text>
              {data?.totalEarnedCoins ? (
                <Text className="text-xs text-slate-500 mt-2">
                  {data.totalEarnedCoins} earned from engagement
                </Text>
              ) : null}
            </View>

            {data?.settings?.redeemOptions?.money !== false ? (
              <View className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700 mb-6">
                <Text className="font-semibold text-slate-900 dark:text-white mb-1">
                  Redeem for cash
                </Text>
                <Text className="text-sm text-slate-500 mb-4">
                  Min {minRedeem} coins · ₹{rupeesPerCoin} per coin
                </Text>
                <Input
                  label="Coins to redeem"
                  value={coins}
                  onChangeText={setCoins}
                  keyboardType="number-pad"
                  placeholder={`Min ${minRedeem}`}
                />
                {error ? <AlertBanner message={error} /> : null}
                {success ? (
                  <Text className="text-emerald-600 text-sm mb-3">{success}</Text>
                ) : null}
                <Button
                  title="Redeem CorpCoins"
                  onPress={() => redeemMutation.mutate(Number(coins))}
                  loading={redeemMutation.isPending}
                  disabled={!coins || Number(coins) < minRedeem}
                />
              </View>
            ) : null}

            {(data?.transactions ?? []).length > 0 ? (
              <View className="mb-6">
                <Text className="font-semibold text-slate-900 dark:text-white mb-3">
                  Recent activity
                </Text>
                {data!.transactions!.slice(0, 10).map((tx: CorpCoinTransaction) => (
                  <View
                    key={tx._id}
                    className="flex-row justify-between py-3 border-b border-slate-100 dark:border-slate-700"
                  >
                    <View className="flex-1 mr-2">
                      <Text className="text-slate-900 dark:text-white text-sm">
                        {TX_LABELS[tx.type] ?? tx.type}
                      </Text>
                      <Text className="text-xs text-slate-400 mt-0.5">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                    <Text
                      className={`font-semibold ${
                        tx.coins >= 0 ? "text-emerald-600" : "text-red-500"
                      }`}
                    >
                      {tx.coins >= 0 ? "+" : ""}
                      {tx.coins}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            {(data?.claims ?? []).length > 0 ? (
              <View>
                <Text className="font-semibold text-slate-900 dark:text-white mb-3">
                  Redemption claims
                </Text>
                {data!.claims!.map((claim: CorpCoinClaim) => (
                  <View
                    key={claim._id}
                    className="bg-white dark:bg-slate-800 rounded-xl p-3 mb-2 border border-slate-100 dark:border-slate-700"
                  >
                    <Text className="font-medium text-slate-900 dark:text-white">
                      {claim.itemName ?? claim.type}
                    </Text>
                    <Text className="text-xs text-slate-400 mt-1 capitalize">
                      {claim.status} · {claim.coinsSpent} coins
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </>
  );
}
