import { useState } from "react";
import {
  View,
  Text,
  Modal,
  FlatList,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/constants";
import { sendChatMessageRest } from "@/services/chat.service";
import { useAuth } from "@/hooks/useAuth";
import type { FeedAuthor } from "@/types/api";

interface ShareToFriendsModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  shareText: string;
  mediaPayload?: Record<string, unknown>;
  mediaType?: string;
}

export function ShareToFriendsModal({
  visible,
  onClose,
  title = "Share with a friend",
  shareText,
  mediaPayload,
  mediaType = "post",
}: ShareToFriendsModalProps) {
  const { user } = useAuth();
  const myId = user?._id ?? user?.id;
  const [sending, setSending] = useState<string | null>(null);

  const usersQuery = useQuery({
    queryKey: ["all-users-share"],
    queryFn: async () => {
      const { data } = await apiClient.get<{
        success: boolean;
        users: FeedAuthor[];
      }>(API_ENDPOINTS.auth.allUsers, { params: { limit: 50 } });
      return data.users ?? [];
    },
    enabled: visible,
  });

  async function shareWith(recipient: FeedAuthor) {
    if (!myId || !recipient._id) return;
    setSending(recipient._id);
    try {
      await sendChatMessageRest({
        to: recipient._id,
        text: shareText,
        media: mediaPayload ? JSON.stringify(mediaPayload) : undefined,
        mediaType: mediaPayload ? mediaType : undefined,
      });
      onClose();
    } finally {
      setSending(null);
    }
  }

  const friends = (usersQuery.data ?? []).filter(
    (u) => String(u._id) !== String(myId)
  );

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/40">
        <View className="bg-white dark:bg-slate-800 rounded-t-3xl max-h-[70%]">
          <View className="flex-row items-center justify-between px-4 py-4 border-b border-slate-200 dark:border-slate-700">
            <Text className="text-lg font-bold text-slate-900 dark:text-white">{title}</Text>
            <Pressable onPress={onClose} hitSlop={12}>
              <Ionicons name="close" size={24} color="#64748B" />
            </Pressable>
          </View>
          {usersQuery.isLoading ? (
            <ActivityIndicator className="py-12" color="#0A66C2" />
          ) : (
            <FlatList
              data={friends}
              keyExtractor={(item) => item._id}
              contentContainerStyle={{ padding: 16 }}
              ListEmptyComponent={
                <Text className="text-center text-slate-500 py-8">
                  No friends found to share with.
                </Text>
              }
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => shareWith(item)}
                  disabled={!!sending}
                  className="flex-row items-center py-3 border-b border-slate-100 dark:border-slate-700"
                >
                  <Image
                    source={{
                      uri: item.profilePhoto || "https://picsum.photos/seed/user/80/80",
                    }}
                    style={{ width: 44, height: 44, borderRadius: 22 }}
                  />
                  <View className="ml-3 flex-1">
                    <Text className="font-medium text-slate-900 dark:text-white">
                      {item.fullName}
                    </Text>
                    {item.email ? (
                      <Text className="text-xs text-slate-500">{item.email}</Text>
                    ) : null}
                  </View>
                  {sending === item._id ? (
                    <ActivityIndicator size="small" color="#0A66C2" />
                  ) : (
                    <Ionicons name="paper-plane-outline" size={20} color="#0A66C2" />
                  )}
                </Pressable>
              )}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}
