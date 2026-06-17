import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface ProfileMenuItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  subtitle?: string;
  onPress: () => void;
  destructive?: boolean;
  showChevron?: boolean;
}

export function ProfileMenuItem({
  icon,
  label,
  subtitle,
  onPress,
  destructive,
  showChevron = true,
}: ProfileMenuItemProps) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center bg-white dark:bg-slate-800 rounded-xl px-4 py-3.5 mb-2 border border-slate-100 dark:border-slate-700 active:opacity-90"
    >
      <View
        className={`w-9 h-9 rounded-full items-center justify-center ${
          destructive ? "bg-red-50" : "bg-brand-50 dark:bg-slate-700"
        }`}
      >
        <Ionicons
          name={icon}
          size={18}
          color={destructive ? "#DC2626" : "#0A66C2"}
        />
      </View>
      <View className="ml-3 flex-1">
        <Text
          className={`font-medium ${
            destructive
              ? "text-red-600"
              : "text-slate-900 dark:text-white"
          }`}
        >
          {label}
        </Text>
        {subtitle ? (
          <Text className="text-xs text-slate-400 mt-0.5">{subtitle}</Text>
        ) : null}
      </View>
      {showChevron ? (
        <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
      ) : null}
    </Pressable>
  );
}
