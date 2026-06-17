import { View, Text } from "react-native";

interface ProgressRingProps {
  percent: number;
  size?: number;
  label?: string;
}

export function ProgressRing({ percent, size = 72, label }: ProgressRingProps) {
  const clamped = Math.min(100, Math.max(0, percent));

  return (
    <View className="items-center">
      <View
        style={{ width: size, height: size }}
        className="rounded-full border-4 border-slate-200 dark:border-slate-600 items-center justify-center bg-white dark:bg-slate-800"
      >
        <Text className="font-bold text-brand-500 text-base">{Math.round(clamped)}%</Text>
      </View>
      {label ? (
        <Text className="text-xs text-slate-500 mt-1">{label}</Text>
      ) : null}
    </View>
  );
}
