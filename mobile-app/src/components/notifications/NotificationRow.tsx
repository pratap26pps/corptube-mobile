import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NOTIFICATION_TYPE_COLORS } from "@/constants/notifications";
import type { AppNotification } from "@/types/notifications";

function formatWhen(date: string) {
  return new Date(date).toLocaleString("en-IN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface NotificationRowProps {
  notification: AppNotification;
  onPress: () => void;
}

export function NotificationRow({ notification, onPress }: NotificationRowProps) {
  const color = NOTIFICATION_TYPE_COLORS[notification.type] ?? "#64748B";

  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-start px-4 py-4 border-b border-slate-100 dark:border-slate-700 active:opacity-90 ${
        !notification.read ? "bg-brand-50/40 dark:bg-brand-950/20" : "bg-white dark:bg-slate-800"
      }`}
    >
      <View
        className="w-9 h-9 rounded-xl items-center justify-center mt-0.5"
        style={{ backgroundColor: `${color}20` }}
      >
        <Ionicons name="notifications" size={18} color={color} />
      </View>
      <View className="ml-3 flex-1">
        <Text className="font-semibold text-slate-900 dark:text-white">
          {notification.title}
        </Text>
        {notification.body ? (
          <Text className="text-sm text-slate-600 dark:text-slate-300 mt-1" numberOfLines={2}>
            {notification.body}
          </Text>
        ) : null}
        <Text className="text-xs text-slate-400 mt-2">
          {notification.typeLabel ?? notification.type} · {formatWhen(notification.createdAt)}
        </Text>
      </View>
      {!notification.read ? (
        <View className="w-2.5 h-2.5 rounded-full bg-brand-500 mt-2" />
      ) : null}
    </Pressable>
  );
}
