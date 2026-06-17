import { View, Text } from "react-native";

interface MoneyStatCardProps {
  label: string;
  value: string;
  subtitle?: string;
}

export function MoneyStatCard({ label, value, subtitle }: MoneyStatCardProps) {
  return (
    <View className="flex-1 min-w-[45%] bg-white dark:bg-slate-800 rounded-xl p-3 border border-slate-100 dark:border-slate-700 mb-3">
      <Text className="text-xs text-slate-400 uppercase tracking-wide">{label}</Text>
      <Text className="text-lg font-bold text-slate-900 dark:text-white mt-1">
        {value}
      </Text>
      {subtitle ? (
        <Text className="text-xs text-slate-500 mt-0.5">{subtitle}</Text>
      ) : null}
    </View>
  );
}
