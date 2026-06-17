import { View, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { ChatMessage } from "@/types/chat";

/** WhatsApp-style read receipt blue */
const READ_BLUE = "#34B7F1";
const DELIVERED_GREY = "rgba(255,255,255,0.55)";

interface ChatReadReceiptProps {
  message: ChatMessage;
}

export function ChatReadReceipt({ message }: ChatReadReceiptProps) {
  if (message.status === "sending") {
    return (
      <View className="ml-1">
        <ActivityIndicator size={10} color={DELIVERED_GREY} />
      </View>
    );
  }

  if (message.status === "error") {
    return (
      <Ionicons name="alert-circle" size={12} color="#FCA5A5" style={{ marginLeft: 4 }} />
    );
  }

  const isRead = !!message.isRead;

  return (
    <Ionicons
      name="checkmark-done"
      size={15}
      color={isRead ? READ_BLUE : DELIVERED_GREY}
      style={{ marginLeft: 3, marginTop: 1 }}
    />
  );
}
