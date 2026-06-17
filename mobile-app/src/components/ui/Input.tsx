import { View, Text, TextInput, type TextInputProps } from "react-native";

interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
}

export function Input({
  label,
  error,
  hint,
  required,
  className,
  ...props
}: InputProps & { className?: string }) {
  return (
    <View className="mb-4">
      <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
        {label}
        {required ? <Text className="text-red-500"> *</Text> : null}
      </Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#94A3B8"
        className={`border rounded-xl px-4 py-3 text-slate-900 dark:text-white bg-white dark:bg-slate-800 ${
          error
            ? "border-red-400"
            : "border-slate-200 dark:border-slate-600"
        } ${className ?? ""}`}
        {...props}
      />
      {error ? (
        <Text className="text-red-500 text-xs mt-1">{error}</Text>
      ) : null}
      {hint && !error ? (
        <Text className="text-slate-400 text-xs mt-1">{hint}</Text>
      ) : null}
    </View>
  );
}
