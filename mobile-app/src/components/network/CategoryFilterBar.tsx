import { Pressable, Text, View, useColorScheme } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const BRAND = "#0A66C2";

export type CategoryFilterOption = {
  id: string;
  label: string;
};

interface CategoryFilterButtonProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  showCheckbox?: boolean;
}

export function CategoryFilterButton({
  label,
  selected,
  onPress,
  showCheckbox = false,
}: CategoryFilterButtonProps) {
  const isDark = useColorScheme() === "dark";

  const borderColor = selected ? BRAND : isDark ? "#64748B" : "#94A3B8";
  const backgroundColor = selected
    ? BRAND
    : isDark
      ? "#1E293B"
      : "#FFFFFF";
  const textColor = selected ? "#FFFFFF" : isDark ? "#F8FAFC" : "#0F172A";

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => ({
        height: 40,
        paddingHorizontal: 16,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor,
        backgroundColor,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        opacity: pressed ? 0.9 : 1,
        transform: [{ scale: pressed ? 0.98 : 1 }],
      })}
    >
      {showCheckbox ? (
        <View
          style={{
            width: 16,
            height: 16,
            borderRadius: 4,
            borderWidth: 1.5,
            borderColor: selected ? "#FFFFFF" : borderColor,
            backgroundColor: selected ? "#FFFFFF" : "transparent",
            alignItems: "center",
            justifyContent: "center",
            marginRight: 8,
          }}
        >
          {selected ? (
            <Ionicons name="checkmark" size={10} color={BRAND} />
          ) : null}
        </View>
      ) : null}
      <Text
        numberOfLines={1}
        style={{
          includeFontPadding: false,
          fontSize: 13,
          lineHeight: 18,
          fontWeight: "600",
          color: textColor,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

interface CategoryFilterBarProps {
  options: CategoryFilterOption[];
  selectedId?: string;
  onSelect?: (id: string | undefined) => void;
  showCheckbox?: boolean;
  selectedKeys?: string[];
  onToggleKey?: (key: string) => void;
}

export function CategoryFilterBar({
  options,
  selectedId,
  onSelect,
  showCheckbox = false,
  selectedKeys = [],
  onToggleKey,
}: CategoryFilterBarProps) {
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
        paddingHorizontal: 16,
        paddingTop: 4,
        paddingBottom: 14,
      }}
    >
      {options.map((option) => {
        const selected = showCheckbox
          ? selectedKeys.includes(option.id)
          : (option.id === "all" && !selectedId) || selectedId === option.id;

        return (
          <CategoryFilterButton
            key={option.id}
            label={option.label}
            selected={selected}
            showCheckbox={showCheckbox}
            onPress={() => {
              if (showCheckbox && onToggleKey) {
                onToggleKey(option.id);
                return;
              }
              onSelect?.(option.id === "all" ? undefined : option.id);
            }}
          />
        );
      })}
    </View>
  );
}
