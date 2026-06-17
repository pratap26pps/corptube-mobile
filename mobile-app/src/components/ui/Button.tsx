import {
  Pressable,
  Text,
  ActivityIndicator,
  type PressableProps,
} from "react-native";

interface ButtonProps extends PressableProps {
  title: string;
  variant?: "primary" | "secondary" | "ghost";
  loading?: boolean;
  size?: "sm" | "md" | "lg";
}

const variantClasses = {
  primary: "bg-brand-500 active:bg-brand-600",
  secondary: "bg-slate-100 dark:bg-slate-800 active:opacity-80",
  ghost: "bg-transparent active:opacity-70",
};

const textClasses = {
  primary: "text-white",
  secondary: "text-slate-900 dark:text-slate-100",
  ghost: "text-brand-500",
};

const sizeClasses = {
  sm: "px-4 py-2",
  md: "px-6 py-3",
  lg: "px-8 py-4",
};

export function Button({
  title,
  variant = "primary",
  loading = false,
  size = "md",
  disabled,
  className,
  ...props
}: ButtonProps & { className?: string }) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      className={`rounded-xl items-center justify-center flex-row ${variantClasses[variant]} ${sizeClasses[size]} ${disabled ? "opacity-50" : ""} ${className ?? ""}`}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === "primary" ? "#fff" : "#0A66C2"} />
      ) : (
        <Text className={`font-semibold text-base ${textClasses[variant]}`}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}
