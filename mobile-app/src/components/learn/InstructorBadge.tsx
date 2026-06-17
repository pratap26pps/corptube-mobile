import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "react-native";

const BADGE_CONFIG = {
  top: { label: "Top tutor", icon: "ribbon" as const, color: "#F59E0B" },
  strong: { label: "Strong tutor", icon: "flash" as const, color: "#6366F1" },
  rising: { label: "Rising tutor", icon: "trending-up" as const, color: "#10B981" },
} as const;

type InstructorBadgeType = keyof typeof BADGE_CONFIG;

interface InstructorBadgeProps {
  badge?: string | null;
}

export function InstructorBadge({ badge }: InstructorBadgeProps) {
  if (!badge || !(badge in BADGE_CONFIG)) return null;

  const config = BADGE_CONFIG[badge as InstructorBadgeType];

  return (
    <View className="flex-row items-center self-start rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-2.5 py-1">
      <Ionicons name={config.icon} size={12} color={config.color} />
      <Text className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 ml-1">
        {config.label}
      </Text>
    </View>
  );
}
