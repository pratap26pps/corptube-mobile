import { View, Pressable, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface StarRatingProps {
  value?: number;
  onChange?: (rating: number) => void;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  reviewCount?: number;
}

export function StarRating({
  value = 0,
  onChange,
  size = "sm",
  showValue = false,
  reviewCount,
}: StarRatingProps) {
  const iconSize = size === "lg" ? 28 : size === "md" ? 22 : 16;
  const interactive = typeof onChange === "function";

  return (
    <View className="flex-row items-center flex-wrap">
      <View className="flex-row items-center">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = value >= star;
          return (
            <Pressable
              key={star}
              disabled={!interactive}
              onPress={() => interactive && onChange(star)}
              className="p-0.5"
            >
              <Ionicons
                name={filled ? "star" : "star-outline"}
                size={iconSize}
                color={filled ? "#FBBF24" : "#94A3B8"}
              />
            </Pressable>
          );
        })}
      </View>
      {showValue ? (
        <Text className="text-sm text-slate-500 ml-1">
          {value > 0 ? value.toFixed(1) : "New"}
          {typeof reviewCount === "number"
            ? ` (${reviewCount} review${reviewCount === 1 ? "" : "s"})`
            : ""}
        </Text>
      ) : null}
    </View>
  );
}
