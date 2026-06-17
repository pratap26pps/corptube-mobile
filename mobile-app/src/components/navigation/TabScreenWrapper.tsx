import { type ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface TabScreenWrapperProps {
  children: ReactNode;
}

/** Adds top safe-area padding for tab screens without a navigation header. */
export function TabScreenWrapper({ children }: TabScreenWrapperProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-1 bg-slate-50 dark:bg-brand-900"
      style={{ paddingTop: insets.top }}
    >
      {children}
    </View>
  );
}
