import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface StreakCardProps {
  streak?: number;
  xp?: number;
}

export function StreakCard({ streak = 0, xp = 0 }: StreakCardProps) {
  return (
    <View className="flex-row mx-4 mb-4 gap-3">
      <View className="flex-1 bg-orange-50 dark:bg-orange-950 rounded-2xl p-4 border border-orange-100 dark:border-orange-900 flex-row items-center">
        <View className="w-10 h-10 rounded-full bg-orange-500 items-center justify-center">
          <Ionicons name="flame" size={22} color="#fff" />
        </View>
        <View className="ml-3">
          <Text className="text-2xl font-bold text-orange-600 dark:text-orange-400">
            {streak}
          </Text>
          <Text className="text-xs text-orange-700/70 dark:text-orange-300/70">
            Day streak
          </Text>
        </View>
      </View>
      <View className="flex-1 bg-brand-50 dark:bg-slate-800 rounded-2xl p-4 border border-brand-100 dark:border-slate-700 flex-row items-center">
        <View className="w-10 h-10 rounded-full bg-brand-500 items-center justify-center">
          <Ionicons name="trophy" size={20} color="#fff" />
        </View>
        <View className="ml-3">
          <Text className="text-2xl font-bold text-brand-600 dark:text-brand-400">
            {xp}
          </Text>
          <Text className="text-xs text-slate-500">XP earned</Text>
        </View>
      </View>
    </View>
  );
}
