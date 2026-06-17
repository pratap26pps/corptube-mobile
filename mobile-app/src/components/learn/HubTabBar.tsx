import { useEffect, useRef } from "react";
import { ScrollView, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { HUB_TABS, type HubTabId } from "@/constants/learn";

type HubTab = (typeof HUB_TABS)[number];

const ICON_MAP: Record<HubTabId, keyof typeof Ionicons.glyphMap> = {
  learn: "book",
  live: "videocam",
  doubts: "help-circle",
  assignments: "document-text",
  practice: "bulb",
  community: "chatbubbles",
  reviews: "star",
};

interface HubTabBarProps {
  active: HubTabId;
  onChange: (tab: HubTabId) => void;
  tabs?: readonly HubTab[];
}

export function HubTabBar({ active, onChange, tabs = HUB_TABS }: HubTabBarProps) {
  const scrollRef = useRef<ScrollView>(null);
  const tabLayouts = useRef<Partial<Record<HubTabId, { x: number; width: number }>>>({});

  useEffect(() => {
    const layout = tabLayouts.current[active];
    if (!layout || !scrollRef.current) return;
    scrollRef.current.scrollTo({
      x: Math.max(0, layout.x - 16),
      animated: true,
    });
  }, [active]);

  return (
    <View className="bg-slate-50 dark:bg-brand-900">
      <ScrollView
        ref={scrollRef}
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        directionalLockEnabled
        style={{ flexGrow: 0 }}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingVertical: 8,
          paddingRight: 32,
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        {tabs.map((tab) => {
          const selected = active === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => onChange(tab.id)}
              onLayout={(event) => {
                const { x, width } = event.nativeEvent.layout;
                tabLayouts.current[tab.id] = { x, width };
              }}
              style={{ flexShrink: 0, marginRight: 8 }}
              className={`flex-row items-center px-4 py-2.5 rounded-full border ${
                selected
                  ? "bg-brand-500 border-brand-500"
                  : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600"
              }`}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
            >
              <Ionicons
                name={ICON_MAP[tab.id]}
                size={16}
                color={selected ? "#fff" : "#64748B"}
              />
              <Text
                className={`ml-2 text-sm font-medium ${
                  selected ? "text-white" : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
