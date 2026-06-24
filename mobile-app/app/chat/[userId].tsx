import { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  Alert,
  Pressable,
} from "react-native";
import { useLocalSearchParams, Stack, useRouter } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/hooks/useAuth";
import { useSocket } from "@/hooks/useSocket";
import { ChatBubble } from "@/components/chat/ChatBubble";
import { ChatMessageComposer } from "@/components/chat/ChatMessageComposer";
import {
  ChatMediaViewer,
  useChatMediaViewer,
} from "@/components/chat/ChatMediaViewer";
import { fetchChatMessages, clearChatMessages } from "@/services/chat.service";
import { uploadChatMedia } from "@/services/media.service";
import { fetchUserById } from "@/services/profile.service";
import { CHAT_QUERY_KEYS } from "@/constants/chat";
import { PROFILE_QUERY_KEYS } from "@/constants/profile";
import type { ChatMessage } from "@/types/chat";
import {
  dedupeChatMessages,
  finalizeOutgoingMessage,
  mergeServerWithPending,
  upsertChatMessage,
  chatMessageKey,
} from "@/utils/chatMessages";

export default function ChatScreen() {
  const { userId: partnerId } = useLocalSearchParams<{ userId: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const myId = user?._id ?? user?.id;
  const queryClient = useQueryClient();
  const flatListRef = useRef<FlatList>(null);
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();

  const [text, setText] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typing, setTyping] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingMessage, setEditingMessage] = useState<ChatMessage | null>(null);
  const { item: mediaViewerItem, openMedia, closeMedia } = useChatMediaViewer();

  const { sendMessage, emitTyping, markAsRead, editMessage, deleteMessage, events, connected } =
    useSocket(!!myId);

  const partnerQuery = useQuery({
    queryKey: PROFILE_QUERY_KEYS.user(partnerId ?? ""),
    queryFn: () => fetchUserById(partnerId!),
    enabled: !!partnerId,
  });

  const messagesQuery = useQuery({
    queryKey: CHAT_QUERY_KEYS.messages(partnerId ?? ""),
    queryFn: () => fetchChatMessages(partnerId!),
    enabled: !!partnerId && !!myId,
  });

  const isMessageForChat = useCallback(
    (msg: ChatMessage) => {
      if (!partnerId || !myId) return false;
      const sender = String(msg.sender);
      const recipient = String(msg.recipient);
      return (
        (sender === String(partnerId) && recipient === String(myId)) ||
        (sender === String(myId) && recipient === String(partnerId))
      );
    },
    [partnerId, myId]
  );

  useEffect(() => {
    if (!messagesQuery.data) return;
    const normalized = messagesQuery.data.filter(isMessageForChat);

    setMessages((prev) =>
      mergeServerWithPending(
        normalized.map((m: ChatMessage) => ({
          ...m,
          status: String(m.sender) === String(myId) ? ("sent" as const) : undefined,
        })),
        prev
      )
    );

    const unread = normalized
      .filter((m: ChatMessage) => String(m.sender) !== String(myId) && !m.isRead)
      .map((m: ChatMessage) => m._id);
    if (unread.length) markAsRead(unread);
  }, [messagesQuery.data, isMessageForChat, myId, markAsRead]);

  useEffect(() => {
    if (!events) return;

    if (events.type === "message-sent") {
      const incoming = events.payload;
      if (!isMessageForChat(incoming)) return;
      if (String(incoming.sender) !== String(myId)) return;
      setMessages((prev) => upsertChatMessage(prev, incoming, myId));
      queryClient.invalidateQueries({
        queryKey: CHAT_QUERY_KEYS.conversations(myId!),
      });
      return;
    }

    if (events.type === "message") {
      const incoming = events.payload;
      if (!isMessageForChat(incoming)) return;
      if (String(incoming.sender) === String(myId)) return;
      setMessages((prev) => upsertChatMessage(prev, incoming, myId));
      if (!incoming.isRead) {
        markAsRead([incoming._id]);
      }
      queryClient.invalidateQueries({
        queryKey: CHAT_QUERY_KEYS.conversations(myId!),
      });
    }

    if (events.type === "typing" && String(events.payload.from) === String(partnerId)) {
      setTyping(!!events.payload.isTyping);
    }

    if (events.type === "message-edited") {
      const edited = events.payload;
      if (!isMessageForChat(edited)) return;
      setMessages((prev) =>
        prev.map((m) =>
          String(m._id) === String(edited._id) ? { ...m, ...edited } : m
        )
      );
    }

    if (events.type === "message-deleted") {
      setMessages((prev) =>
        prev.filter((m) => String(m._id) !== String(events.payload.messageId))
      );
    }

    if (events.type === "message-read") {
      const { messageId, readAt } = events.payload;
      setMessages((prev) =>
        prev.map((m) =>
          String(m._id) === String(messageId)
            ? { ...m, isRead: true, readAt: readAt ?? m.readAt }
            : m
        )
      );
    }
  }, [events, isMessageForChat, myId, partnerId, markAsRead, queryClient]);

  useEffect(() => {
    const event = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const sub = Keyboard.addListener(event, () => {
      requestAnimationFrame(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      });
    });
    return () => sub.remove();
  }, []);

  function scrollMessagesToEnd() {
    requestAnimationFrame(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    });
  }

  function handleSendAck(
    clientId: string,
    savedMsg: ChatMessage | { status?: string; moderation?: unknown }
  ) {
    if (!savedMsg || (savedMsg as { status?: string }).status === "error") {
      const errMsg = (savedMsg as { message?: string }).message;
      if (errMsg === "moderation_blocked") {
        setMessages((prev) => prev.filter((m) => m._id !== clientId));
        Alert.alert(
          "Message blocked",
          "This message was flagged by our safety systems. Please revise and try again."
        );
        return;
      }
      setMessages((prev) =>
        prev.map((m) => (m._id === clientId ? { ...m, status: "error" } : m))
      );
      return;
    }
    setMessages((prev) =>
      finalizeOutgoingMessage(prev, clientId, savedMsg as ChatMessage)
    );
    if (myId) {
      queryClient.invalidateQueries({
        queryKey: CHAT_QUERY_KEYS.conversations(myId),
      });
    }
  }

  function dispatchMessage(payload: {
    text?: string;
    media?: string;
    mediaType?: string;
  }) {
    if (!partnerId || !myId) return;

    const clientId = `tmp_${Date.now()}`;
    const optimistic: ChatMessage = {
      _id: clientId,
      clientId,
      sender: myId,
      recipient: partnerId,
      text: payload.text,
      media: payload.media,
      mediaType: payload.mediaType,
      status: "sending",
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => dedupeChatMessages([...prev, optimistic]));

    sendMessage(
      {
        to: partnerId,
        text: payload.text,
        media: payload.media,
        mediaType: payload.mediaType,
      },
      (savedMsg) => handleSendAck(clientId, savedMsg)
    );
  }

  function handleSend() {
    if (!partnerId || !myId || uploading) return;

    if (editingMessage) {
      handleSaveEdit();
      return;
    }

    if (!text.trim()) return;
    const messageText = text.trim();
    setText("");
    dispatchMessage({ text: messageText });
  }

  function handleStartEdit(message: ChatMessage) {
    setEditingMessage(message);
    setText(message.text ?? "");
  }

  function handleCancelEdit() {
    setEditingMessage(null);
    setText("");
  }

  function handleSaveEdit() {
    if (!editingMessage || !text.trim()) {
      Alert.alert("Edit message", "Message cannot be empty.");
      return;
    }

    const messageId = editingMessage._id;
    const previousText = editingMessage.text ?? "";
    const wasEdited = editingMessage.edited;
    const newText = text.trim();

    if (newText === previousText) {
      handleCancelEdit();
      return;
    }

    setMessages((prev) =>
      prev.map((m) =>
        String(m._id) === String(messageId)
          ? { ...m, text: newText, edited: true }
          : m
      )
    );
    setText("");
    setEditingMessage(null);

    editMessage({ messageId, text: newText }, (ack) => {
      if (!ack || ack.status !== "ok") {
        setMessages((prev) =>
          prev.map((m) =>
            String(m._id) === String(messageId)
              ? { ...m, text: previousText, edited: wasEdited }
              : m
          )
        );
        Alert.alert("Edit failed", "Could not update the message. Please try again.");
        return;
      }
      if (ack.message) {
        setMessages((prev) =>
          prev.map((m) =>
            String(m._id) === String(messageId)
              ? { ...m, ...ack.message, edited: true, status: "sent" as const }
              : m
          )
        );
      }
    });
  }

  function handleDeleteMessage(message: ChatMessage) {
    const messageId = message._id;
    const snapshot = messages;

    setMessages((prev) => prev.filter((m) => String(m._id) !== String(messageId)));
    if (editingMessage && String(editingMessage._id) === String(messageId)) {
      handleCancelEdit();
    }

    deleteMessage({ messageId }, (ack) => {
      if (!ack || ack.status !== "ok") {
        setMessages(snapshot);
        Alert.alert("Delete failed", "Could not delete the message. Please try again.");
      }
    });
  }

  async function handleSendMedia(payload: {
    uri: string;
    mediaType: "image" | "video" | "audio";
    caption?: string;
  }) {
    if (!partnerId || !myId || uploading) return;

    const clientId = `tmp_${Date.now()}`;
    const optimistic: ChatMessage = {
      _id: clientId,
      clientId,
      sender: myId,
      recipient: partnerId,
      text: payload.caption,
      media: payload.uri,
      mediaType: payload.mediaType,
      status: "sending",
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => dedupeChatMessages([...prev, optimistic]));
    setUploading(true);

    try {
      const remoteUrl = await uploadChatMedia(payload.uri, payload.mediaType);
      sendMessage(
        {
          to: partnerId,
          text: payload.caption,
          media: remoteUrl,
          mediaType: payload.mediaType,
        },
        (savedMsg) => handleSendAck(clientId, savedMsg)
      );
    } catch {
      setMessages((prev) =>
        prev.map((m) => (m._id === clientId ? { ...m, status: "error" } : m))
      );
      Alert.alert("Upload failed", "Could not send media. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  const partner = partnerQuery.data;

  const handleClearChat = useCallback(() => {
    if (!partnerId) return;
    Alert.alert(
      "Clear chat",
      "Delete all messages in this conversation? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: async () => {
            try {
              await clearChatMessages(partnerId);
              setMessages([]);
              queryClient.invalidateQueries({
                queryKey: CHAT_QUERY_KEYS.messages(partnerId),
              });
            } catch {
              Alert.alert("Error", "Could not clear chat.");
            }
          },
        },
      ]
    );
  }, [partnerId, queryClient]);

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: partner?.fullName ?? "Chat",
          headerBackTitle: "Back",
          headerRight: () => (
            <Pressable onPress={handleClearChat} hitSlop={12} className="mr-2 px-2 py-1">
              <Text className="text-red-500 text-sm font-medium">Clear</Text>
            </Pressable>
          ),
        }}
      />
      <KeyboardAvoidingView
        className="flex-1 bg-slate-50 dark:bg-brand-900"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? headerHeight : 0}
      >
        {!connected ? (
          <View className="bg-amber-50 px-4 py-2">
            <Text className="text-xs text-amber-700 text-center">
              Connecting to chat...
            </Text>
          </View>
        ) : null}

        <View className="flex-1">
          {messagesQuery.isLoading ? (
            <ActivityIndicator className="flex-1" color="#0A66C2" />
          ) : (
            <FlatList
              ref={flatListRef}
              data={messages}
              keyExtractor={(item) => chatMessageKey(item)}
              style={{ flex: 1 }}
              contentContainerStyle={{ paddingVertical: 12, flexGrow: 1 }}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="interactive"
              onContentSizeChange={scrollMessagesToEnd}
              renderItem={({ item }) => (
                <ChatBubble
                  message={item}
                  isMine={String(item.sender) === String(myId)}
                  myId={myId}
                  onEdit={handleStartEdit}
                  onDelete={handleDeleteMessage}
                  onOpenMedia={openMedia}
                />
              )}
              ListEmptyComponent={
                <Text className="text-slate-400 text-center py-12">
                  Say hello to {partner?.fullName ?? "them"}!
                </Text>
              }
            />
          )}
        </View>

        {typing ? (
          <Text className="text-xs text-slate-400 px-4 pb-1">Typing...</Text>
        ) : null}

        <ChatMessageComposer
          text={text}
          onChangeText={setText}
          onSendText={handleSend}
          onSendMedia={handleSendMedia}
          onTypingChange={(isTyping) => {
            if (partnerId) emitTyping({ to: partnerId, isTyping });
          }}
          onFocus={scrollMessagesToEnd}
          uploading={uploading}
          editing={!!editingMessage}
          onCancelEdit={handleCancelEdit}
          paddingBottom={Math.max(insets.bottom, Platform.OS === "android" ? 10 : 8)}
        />
      </KeyboardAvoidingView>

      <ChatMediaViewer item={mediaViewerItem} onClose={closeMedia} />
    </>
  );
}
