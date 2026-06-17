import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

interface UploadOptionCardProps {
  icon: IoniconName;
  label: string;
  description: string;
  fields: readonly string[];
  onPress: () => void;
}

export function UploadOptionCard({
  icon,
  label,
  description,
  fields,
  onPress,
}: UploadOptionCardProps) {
  return (
    <Pressable
      onPress={onPress}
      className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 mb-3 active:opacity-90"
    >
      <View className="flex-row items-start">
        <View className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-900/40 items-center justify-center mr-3">
          <Ionicons name={icon} size={24} color="#0A66C2" />
        </View>
        <View className="flex-1 pr-2">
          <Text className="font-semibold text-slate-900 dark:text-white">{label}</Text>
          <Text className="text-sm text-slate-500 mt-0.5">{description}</Text>
          <View className="flex-row flex-wrap gap-1.5 mt-2.5">
            {fields.map((field) => (
              <View
                key={field}
                className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 border border-slate-200 dark:border-slate-600"
              >
                <Text className="text-[10px] font-medium text-slate-500">{field}</Text>
              </View>
            ))}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
      </View>
    </Pressable>
  );
}
