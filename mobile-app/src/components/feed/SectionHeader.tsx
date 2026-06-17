import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  onSeeAll?: () => void;
}

export function SectionHeader({ title, subtitle, onSeeAll }: SectionHeaderProps) {
  return (
    <View className="flex-row items-center justify-between px-4 mb-3">
      <View className="flex-1">
        <Text className="text-lg font-bold text-slate-900 dark:text-white">
          {title}
        </Text>
        {subtitle ? (
          <Text className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {onSeeAll ? (
        <Pressable
          onPress={onSeeAll}
          className="flex-row items-center"
          accessibilityRole="button"
          accessibilityLabel={`See all ${title}`}
        >
          <Text className="text-brand-500 font-medium text-sm mr-1">See all</Text>
          <Ionicons name="chevron-forward" size={16} color="#0A66C2" />
        </Pressable>
      ) : null}
    </View>
  );
}
