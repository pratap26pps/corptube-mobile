import { View, Text } from "react-native";

interface AlertBannerProps {
  message: string;
  variant?: "error" | "success" | "info";
}

const variants = {
  error: "bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800",
  success: "bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800",
  info: "bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800",
};

const textVariants = {
  error: "text-red-700 dark:text-red-300",
  success: "text-emerald-700 dark:text-emerald-300",
  info: "text-blue-700 dark:text-blue-300",
};

export function AlertBanner({
  message,
  variant = "error",
}: AlertBannerProps) {
  if (!message) return null;

  return (
    <View
      role="alert"
      className={`mb-4 p-3 rounded-xl border ${variants[variant]}`}
    >
      <Text className={`text-sm ${textVariants[variant]}`}>{message}</Text>
    </View>
  );
}
