import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CorpTubeLogo } from "@/components/brand/CorpTubeLogo";
import { NotificationBell } from "@/components/notifications/NotificationBell";

export function HomeHeader() {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="bg-white dark:bg-brand-900 border-b border-slate-200 dark:border-slate-700"
      style={{ paddingTop: insets.top }}
    >
      <View className="flex-row items-center justify-between px-4 py-2.5">
        <CorpTubeLogo height={30} />
        <NotificationBell />
      </View>
    </View>
  );
}
