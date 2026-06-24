import { View, Text } from "react-native";

export function AuthDivider() {
  return (
    <View className="flex-row items-center gap-3 py-2">
      <View className="flex-1 h-px bg-slate-200 dark:bg-slate-600" />
      <Text className="text-xs text-slate-400 uppercase">or</Text>
      <View className="flex-1 h-px bg-slate-200 dark:bg-slate-600" />
    </View>
  );
}
