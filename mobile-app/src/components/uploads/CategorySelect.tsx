import { View, Text, Pressable, ScrollView } from "react-native";
import { UPLOAD_CATEGORIES, type UploadCategory } from "@/constants/uploads";

interface CategorySelectProps {
  value: UploadCategory | "";
  onChange: (value: UploadCategory) => void;
  label?: string;
  required?: boolean;
}

export function CategorySelect({
  value,
  onChange,
  label = "Category",
  required = true,
}: CategorySelectProps) {
  return (
    <View className="mb-4">
      <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
        {label}
        {required ? <Text className="text-red-500"> *</Text> : null}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {UPLOAD_CATEGORIES.map((category) => {
          const selected = value === category;
          return (
            <Pressable
              key={category}
              onPress={() => onChange(category)}
              className={`mr-2 px-3 py-2 rounded-full border ${
                selected
                  ? "bg-brand-500 border-brand-500"
                  : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600"
              }`}
            >
              <Text
                className={`text-xs font-medium ${
                  selected ? "text-white" : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {category}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
