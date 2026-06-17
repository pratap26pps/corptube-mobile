import { View, Text, Pressable } from "react-native";

interface StatCardProps {
  value: number | string;
  label: string;
  onPress?: () => void;
}

export function StatCard({ value, label, onPress }: StatCardProps) {
  const content = (
    <View className="bg-white dark:bg-slate-800 rounded-xl px-3 py-4 border border-slate-200 dark:border-slate-700 items-center min-h-[88px] justify-center">
      <Text className="text-2xl font-bold text-slate-900 dark:text-white">
        {value}
      </Text>
      <Text className="text-xs text-slate-500 mt-1 font-medium text-center">
        {label}
      </Text>
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} className="flex-1 active:opacity-90">
        {content}
      </Pressable>
    );
  }

  return <View className="flex-1">{content}</View>;
}
