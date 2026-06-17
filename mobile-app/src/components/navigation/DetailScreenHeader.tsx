import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface DetailScreenHeaderProps {
  /** When true, only a floating back button is shown (over hero media). */
  floating?: boolean;
}

/** Minimal back control for post/event detail — no stack title bar. */
export function DetailScreenHeader({ floating = true }: DetailScreenHeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  if (!floating) {
    return (
      <View
        className="bg-slate-50 dark:bg-brand-900 border-b border-slate-100 dark:border-slate-800"
        style={{ paddingTop: insets.top }}
      >
        <Pressable
          onPress={() => router.back()}
          className="flex-row items-center px-4 py-3 active:opacity-70"
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={24} color="#0A66C2" />
        </Pressable>
      </View>
    );
  }

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        top: insets.top + 8,
        left: 12,
        zIndex: 20,
      }}
    >
      <Pressable
        onPress={() => router.back()}
        className="w-10 h-10 rounded-full items-center justify-center active:opacity-80"
        style={{ backgroundColor: "rgba(15, 23, 42, 0.55)" }}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <Ionicons name="chevron-back" size={22} color="#fff" />
      </Pressable>
    </View>
  );
}
