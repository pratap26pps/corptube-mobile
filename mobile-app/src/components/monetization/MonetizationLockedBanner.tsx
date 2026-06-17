import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { MonetizationStatus } from "@/types/monetization";

const REQUIREMENT_LABELS: Record<string, string> = {
  profileComplete: "Complete profile (80%+)",
  identityVerified: "Identity verification",
  hasPublishedContent: "Published content",
  hasFirstSale: "First sale or revenue",
  adminApproved: "Admin approval",
};

interface MonetizationLockedBannerProps {
  status: MonetizationStatus;
}

export function MonetizationLockedBanner({ status }: MonetizationLockedBannerProps) {
  if (!status || status.isEligible) return null;

  const requirements = status.requirements ?? {};

  return (
    <View className="bg-amber-50 dark:bg-amber-950/30 rounded-2xl p-4 border border-amber-200 dark:border-amber-900/40 mb-4">
      <View className="flex-row items-start">
        <View className="w-10 h-10 rounded-xl bg-amber-100 items-center justify-center">
          <Ionicons name="lock-closed" size={20} color="#D97706" />
        </View>
        <View className="ml-3 flex-1">
          <Text className="font-semibold text-slate-900 dark:text-white">
            Not yet eligible for monetization
          </Text>
          <Text className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Complete the requirements below to unlock earnings, bank verification, and withdrawals.
          </Text>
          <Text className="text-xs text-slate-500 mt-2">
            Profile completion: {status.profileCompletionPercent ?? 0}%
          </Text>
          {Object.entries(REQUIREMENT_LABELS).map(([key, label]) => {
            const done = requirements[key];
            return (
              <View key={key} className="flex-row items-center mt-2">
                <Ionicons
                  name={done ? "checkmark-circle" : "ellipse-outline"}
                  size={16}
                  color={done ? "#16A34A" : "#94A3B8"}
                />
                <Text
                  className={`ml-2 text-sm ${
                    done ? "text-slate-900 dark:text-white" : "text-slate-500"
                  }`}
                >
                  {label}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}
