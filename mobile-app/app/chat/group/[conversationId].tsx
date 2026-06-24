import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Modal,
  Keyboard,
} from "react-native";
import { useLocalSearchParams, Stack, useRouter } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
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
import { Avatar } from "@/components/feed/Avatar";
import {
  fetchGroupChat,
  fetchGroupMessages,
  addGroupMembers,
  deleteGroupChat,
  leaveGroupChat,
} from "@/services/chat.service";
import { fetchAllUsers } from "@/services/profile.service";
import { uploadChatMedia } from "@/services/media.service";
import { CHAT_QUERY_KEYS } from "@/constants/chat";
import type { ChatMessage } from "@/types/chat";
import type { ProfileUser } from "@/types/profile";
import {
  dedupeChatMessages,
  finalizeOutgoingMessage,
  chatMessageKey,
} from "@/utils/chatMessages";

function senderIdOf(message: ChatMessage) {
  const sender = message.sender as string | { _id?: string };
  return String(typeof sender === "object" ? sender?._id : sender || "");
}

export default function GroupChatScreen() {
  const { conversationId } = useLocalSearchParams<{ conversationId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const myId = user?._id ?? user?.id;
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const flatListRef = useRef<FlatList>(null);

  const [text, setText] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [addMembersOpen, setAddMembersOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [memberResults, setMemberResults] = useState<ProfileUser[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [addingMembers, setAddingMembers] = useState(false);
  const { item: mediaViewerItem, openMedia, closeMedia } = useChatMediaViewer();

  const { sendGroupMessage, events, connected } = useSocket(!!myId);

  const groupQuery = useQuery({
    queryKey: CHAT_QUERY_KEYS.group(conversationId ?? ""),
    queryFn: () => fetchGroupChat(conversationId!),
    enabled: !!conversationId,
  });

  const messagesQuery = useQuery({
    queryKey: CHAT_QUERY_KEYS.groupMessages(conversationId ?? ""),
    queryFn: () => fetchGroupMessages(conversationId!),
    enabled: !!conversationId && !!myId,
  });

  const group = groupQuery.data;
  const isCreator =
    group?.createdBy &&
    String(
      typeof group.createdBy === "object" ? group.createdBy._id : group.createdBy
    ) === String(myId);

  const participantMap = useMemo(() => {
    const map = new Map<string, { fullName?: string; profilePhoto?: string }>();
    (group?.participants || []).forEach((p) => map.set(String(p._id), p));
    return map;
  }, [group?.participants]);

  const existingMemberIds = useMemo(
    () => new Set((group?.participants || []).map((p) => String(p._id))),
    [group?.participants]
  );

  useEffect(() => {
    if (!messagesQuery.data) return;
    setMessages(
      messagesQuery.data.map((m) => ({
        ...m,
        status: senderIdOf(m) === String(myId) ? ("sent" as const) : undefined,
      }))
    );
  }, [messagesQuery.data, myId]);

  useEffect(() => {
    if (!events || !conversationId) return;

    if (events.type === "group-updated") {
      const payload = events.payload;
      if (String(payload.conversationId) !== String(conversationId)) return;
      if (payload.conversation) {
        queryClient.setQueryData(
          CHAT_QUERY_KEYS.group(conversationId),
          payload.conversation
        );
      }
      return;
    }

    if (events.type === "group-left" || events.type === "group-dissolved") {
      const payload = events.payload;
      if (String(payload.conversationId) !== String(conversationId)) return;
      router.replace("/(tabs)/network");
    }
  }, [events, conversationId, queryClient, router]);

  useEffect(() => {
    if (!events?.payload || !conversationId) return;
    if (events.type !== "message" && events.type !== "message-sent") return;
    const msg = events.payload as ChatMessage;
    if (String(msg.conversation) !== String(conversationId)) return;

    setMessages((prev) => {
      const next = dedupeChatMessages([
        ...prev.filter(
          (item) =>
            !(
              item.status === "sending" &&
              senderIdOf(item) === String(myId) &&
              item.text === msg.text &&
              !item.media &&
              senderIdOf(msg) === String(myId)
            )
        ),
        {
          ...msg,
          status: senderIdOf(msg) === String(myId) ? ("sent" as const) : undefined,
        },
      ]);
      return next;
    });
    if (myId) {
      queryClient.invalidateQueries({
        queryKey: CHAT_QUERY_KEYS.conversations(myId),
      });
    }
  }, [events, conversationId, myId, queryClient]);

  useEffect(() => {
    if (!addMembersOpen || memberSearch.trim().length < 2) {
      setMemberResults([]);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await fetchAllUsers({ q: memberSearch.trim(), limit: 20 });
        if (!cancelled) {
          setMemberResults(
            (res.data || []).filter(
              (u) =>
                String(u._id) !== String(myId) && !existingMemberIds.has(String(u._id))
            )
          );
        }
      } catch {
        if (!cancelled) setMemberResults([]);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [memberSearch, addMembersOpen, existingMemberIds, myId]);

  useEffect(() => {
    const event = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const sub = Keyboard.addListener(event, () => {
      requestAnimationFrame(() => flatListRef.current?.scrollToEnd({ animated: true }));
    });
    return () => sub.remove();
  }, []);

  const handleSendAck = useCallback(
    (clientId: string, savedMsg: ChatMessage | { status?: string }) => {
      if (!savedMsg || (savedMsg as { status?: string }).status === "error") {
        setMessages((prev) =>
          prev.map((m) => (m._id === clientId ? { ...m, status: "error" } : m))
        );
        Alert.alert("Send failed", "Could not send your message. Please try again.");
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
    },
    [myId, queryClient]
  );

  const dispatchMessage = useCallback(
    (payload: { text?: string; media?: string; mediaType?: string }) => {
      if (!conversationId || !myId) return;

      const clientId = `tmp_${Date.now()}`;
      const optimistic: ChatMessage = {
        _id: clientId,
        clientId,
        conversation: conversationId,
        sender: myId,
        recipient: "",
        text: payload.text,
        media: payload.media,
        mediaType: payload.mediaType,
        status: "sending",
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => dedupeChatMessages([...prev, optimistic]));

      sendGroupMessage(
        {
          conversationId,
          text: payload.text,
          media: payload.media,
          mediaType: payload.mediaType,
        },
        (savedMsg) => handleSendAck(clientId, savedMsg)
      );
    },
    [conversationId, myId, sendGroupMessage, handleSendAck]
  );

  const handleSend = useCallback(() => {
    if (!text.trim() || uploading) return;
    const messageText = text.trim();
    setText("");
    dispatchMessage({ text: messageText });
  }, [text, uploading, dispatchMessage]);

  const handleSendMedia = useCallback(
    async (payload: {
      uri: string;
      mediaType: "image" | "video" | "audio";
      caption?: string;
    }) => {
      if (!conversationId || uploading) return;

      const clientId = `tmp_${Date.now()}`;
      const optimistic: ChatMessage = {
        _id: clientId,
        clientId,
        conversation: conversationId,
        sender: myId!,
        recipient: "",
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
        sendGroupMessage(
          {
            conversationId,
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
    },
    [conversationId, myId, uploading, sendGroupMessage, handleSendAck]
  );

  const handleDeleteGroup = () => {
    Alert.alert(
      "Delete group",
      "This will delete the group for everyone. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteGroupChat(conversationId!);
              router.replace("/(tabs)/network");
            } catch (err) {
              Alert.alert(
                "Delete failed",
                err instanceof Error ? err.message : "Please try again"
              );
            }
          },
        },
      ]
    );
    setMenuOpen(false);
  };

  const handleLeaveGroup = () => {
    Alert.alert(
      "Leave group",
      "You will no longer receive messages from this group.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Leave",
          style: "destructive",
          onPress: async () => {
            try {
              const result = await leaveGroupChat(conversationId!);
              Alert.alert("Left group", result.message || "You left the group");
              router.replace("/(tabs)/network");
            } catch (err) {
              Alert.alert(
                "Could not leave",
                err instanceof Error ? err.message : "Please try again"
              );
            }
          },
        },
      ]
    );
    setMenuOpen(false);
  };

  const handleAddMembers = async () => {
    if (!selectedMembers.length) return;
    setAddingMembers(true);
    try {
      await addGroupMembers(conversationId!, selectedMembers);
      await groupQuery.refetch();
      setAddMembersOpen(false);
      setSelectedMembers([]);
      setMemberSearch("");
      Alert.alert("Success", "Members added to the group");
    } catch (err) {
      Alert.alert(
        "Could not add members",
        err instanceof Error ? err.message : "Please try again"
      );
    } finally {
      setAddingMembers(false);
    }
  };

  if (groupQuery.isLoading || messagesQuery.isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-slate-900">
        <ActivityIndicator color="#0A66C2" />
      </View>
    );
  }

  const memberCount = group?.participants?.length || 0;
  const creatorId = String(
    typeof group?.createdBy === "object" ? group?.createdBy?._id : group?.createdBy || ""
  );

  return (
    <>
      <Stack.Screen
        options={{
          title: group?.name || "Group Chat",
          headerBackTitle: "Back",
          headerRight: () => (
            <Pressable onPress={() => setMenuOpen(true)} className="p-2 mr-1">
              <Ionicons name="ellipsis-vertical" size={20} color="#0A66C2" />
            </Pressable>
          ),
        }}
      />
      <KeyboardAvoidingView
        className="flex-1 bg-slate-50 dark:bg-slate-900"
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

        <Pressable
          onPress={() => setMembersOpen(true)}
          className="px-4 py-2 bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 flex-row items-center justify-center gap-1"
        >
          <Ionicons name="people" size={14} color="#64748b" />
          <Text className="text-xs text-slate-500">{memberCount} members · View all</Text>
        </Pressable>

        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => chatMessageKey(item)}
          contentContainerStyle={{ paddingVertical: 12, flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
          ListEmptyComponent={
            <Text className="text-slate-400 text-center py-16">
              No messages yet. Say hello to the group.
            </Text>
          }
          renderItem={({ item }) => {
            const sid = senderIdOf(item);
            const sender = participantMap.get(sid);
            const senderFromMsg =
              typeof item.sender === "object" && item.sender
                ? (item.sender as { fullName?: string }).fullName
                : undefined;
            return (
              <ChatBubble
                message={item}
                isMine={sid === String(myId)}
                myId={myId}
                senderName={
                  sid !== String(myId)
                    ? senderFromMsg || sender?.fullName
                    : undefined
                }
                onOpenMedia={openMedia}
              />
            );
          }}
        />

        <ChatMessageComposer
          text={text}
          onChangeText={setText}
          onSendText={handleSend}
          onSendMedia={handleSendMedia}
          onTypingChange={() => {}}
          uploading={uploading}
          paddingBottom={Math.max(insets.bottom, 8)}
        />
      </KeyboardAvoidingView>

      <ChatMediaViewer item={mediaViewerItem} onClose={closeMedia} />

      <Modal visible={menuOpen} transparent animationType="fade">
        <Pressable className="flex-1 bg-black/40" onPress={() => setMenuOpen(false)}>
          <View className="absolute right-4 top-24 bg-white dark:bg-slate-800 rounded-2xl shadow-lg w-56 overflow-hidden">
            <Pressable
              onPress={() => {
                setMenuOpen(false);
                setMembersOpen(true);
              }}
              className="flex-row items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-700"
            >
              <Ionicons name="people" size={18} color="#0A66C2" />
              <Text className="text-slate-900 dark:text-white">View members</Text>
            </Pressable>
            {isCreator ? (
              <>
                <Pressable
                  onPress={() => {
                    setMenuOpen(false);
                    setAddMembersOpen(true);
                  }}
                  className="flex-row items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-700"
                >
                  <Ionicons name="person-add" size={18} color="#0A66C2" />
                  <Text className="text-slate-900 dark:text-white">Add people</Text>
                </Pressable>
                <Pressable
                  onPress={handleDeleteGroup}
                  className="flex-row items-center gap-3 px-4 py-3.5"
                >
                  <Ionicons name="trash" size={18} color="#EF4444" />
                  <Text className="text-red-500">Delete group</Text>
                </Pressable>
              </>
            ) : null}
            <Pressable
              onPress={handleLeaveGroup}
              className="flex-row items-center gap-3 px-4 py-3.5 border-t border-slate-100 dark:border-slate-700"
            >
              <Ionicons name="log-out-outline" size={18} color="#64748b" />
              <Text className="text-slate-900 dark:text-white">Leave group</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      <Modal visible={membersOpen} animationType="slide" transparent>
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-white dark:bg-slate-900 rounded-t-3xl max-h-[80%]">
            <View className="flex-row items-center justify-between px-4 py-4 border-b border-slate-100 dark:border-slate-700">
              <Text className="text-lg font-semibold text-slate-900 dark:text-white">
                Group members ({memberCount})
              </Text>
              <Pressable onPress={() => setMembersOpen(false)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </Pressable>
            </View>
            <FlatList
              data={group?.participants ?? []}
              keyExtractor={(item) => item._id}
              style={{ maxHeight: 420 }}
              renderItem={({ item }) => {
                const isMe = String(item._id) === String(myId);
                const isGroupCreator = String(item._id) === creatorId;
                return (
                  <Pressable
                    onPress={() => {
                      setMembersOpen(false);
                      router.push(`/network/user/${item._id}`);
                    }}
                    className="flex-row items-center px-4 py-3 border-b border-slate-50 dark:border-slate-800"
                  >
                    <Avatar uri={item.profilePhoto} name={item.fullName} size={44} />
                    <View className="ml-3 flex-1">
                      <View className="flex-row items-center gap-2 flex-wrap">
                        <Text className="font-semibold text-slate-900 dark:text-white">
                          {item.fullName}
                          {isMe ? " (You)" : ""}
                        </Text>
                        {isGroupCreator ? (
                          <Text className="text-[10px] px-2 py-0.5 rounded-full bg-brand-50 text-brand-500 font-medium">
                            Creator
                          </Text>
                        ) : null}
                      </View>
                      <Text className="text-xs text-slate-400">@{item.userId}</Text>
                      {item.accountType ? (
                        <Text className="text-xs text-brand-500 mt-0.5">{item.accountType}</Text>
                      ) : null}
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                  </Pressable>
                );
              }}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={addMembersOpen} animationType="slide" transparent>
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-white dark:bg-slate-900 rounded-t-3xl max-h-[80%]">
            <View className="flex-row items-center justify-between px-4 py-4 border-b border-slate-100 dark:border-slate-700">
              <Text className="text-lg font-semibold text-slate-900 dark:text-white">
                Add people
              </Text>
              <Pressable onPress={() => setAddMembersOpen(false)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </Pressable>
            </View>
            <View className="px-4 py-3">
              <TextInput
                value={memberSearch}
                onChangeText={setMemberSearch}
                placeholder="Search by name or @userId..."
                placeholderTextColor="#94A3B8"
                className="h-11 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </View>
            <FlatList
              data={memberResults}
              keyExtractor={(item) => item._id}
              style={{ maxHeight: 320 }}
              ListEmptyComponent={
                <Text className="text-slate-400 text-center py-10 text-sm">
                  {memberSearch.trim().length < 2
                    ? "Type at least 2 characters"
                    : "No users found"}
                </Text>
              }
              renderItem={({ item }) => {
                const picked = selectedMembers.includes(item._id);
                return (
                  <Pressable
                    onPress={() =>
                      setSelectedMembers((prev) =>
                        prev.includes(item._id)
                          ? prev.filter((id) => id !== item._id)
                          : [...prev, item._id]
                      )
                    }
                    className={`flex-row items-center px-4 py-3 border-b border-slate-50 dark:border-slate-800 ${
                      picked ? "bg-brand-50 dark:bg-brand-900/20" : ""
                    }`}
                  >
                    <Avatar uri={item.profilePhoto} name={item.fullName} size={40} />
                    <View className="ml-3 flex-1">
                      <Text className="font-medium text-slate-900 dark:text-white">
                        {item.fullName}
                      </Text>
                      <Text className="text-xs text-slate-400">@{item.userId}</Text>
                    </View>
                    <Ionicons
                      name={picked ? "checkbox" : "square-outline"}
                      size={22}
                      color={picked ? "#0A66C2" : "#94A3B8"}
                    />
                  </Pressable>
                );
              }}
            />
            <View className="p-4 border-t border-slate-100 dark:border-slate-700">
              <Pressable
                onPress={handleAddMembers}
                disabled={!selectedMembers.length || addingMembers}
                className={`py-3.5 rounded-xl items-center ${
                  selectedMembers.length && !addingMembers
                    ? "bg-brand-500"
                    : "bg-slate-300"
                }`}
              >
                <Text className="text-white font-semibold">
                  {addingMembers
                    ? "Adding..."
                    : `Add ${selectedMembers.length || ""} member${
                        selectedMembers.length === 1 ? "" : "s"
                      }`}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
