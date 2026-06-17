import { View, Text, Pressable } from "react-native";
import { ACCOUNT_TYPES, type AccountType } from "@/constants";

const OPTIONS: { value: AccountType; label: string }[] = [
  { value: ACCOUNT_TYPES.ENTREPRENEUR, label: "Entrepreneur" },
  { value: ACCOUNT_TYPES.BUSINESSMAN, label: "Businessman" },
  { value: ACCOUNT_TYPES.INVESTOR, label: "Investor" },
  { value: ACCOUNT_TYPES.USER, label: "User" },
];

interface AccountTypePickerProps {
  value: AccountType | "";
  onChange: (value: AccountType) => void;
  error?: string;
}

export function AccountTypePicker({
  value,
  onChange,
  error,
}: AccountTypePickerProps) {
  return (
    <View className="mb-4">
      <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
        Category <Text className="text-red-500">*</Text>
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {OPTIONS.map((opt) => {
          const selected = value === opt.value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => onChange(opt.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              className={`px-4 py-2.5 rounded-xl border ${
                selected
                  ? "bg-brand-500 border-brand-500"
                  : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600"
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  selected ? "text-white" : "text-slate-700 dark:text-slate-300"
                }`}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? (
        <Text className="text-red-500 text-xs mt-1">{error}</Text>
      ) : null}
    </View>
  );
}
