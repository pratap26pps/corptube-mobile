import { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/hooks/useAuth";
import { ConversationRow } from "@/components/chat/ConversationRow";
import { Avatar } from "@/components/feed/Avatar";
import { createGroupChat, fetchConversations } from "@/services/chat.service";
import { fetchAllUsers } from "@/services/profile.service";
import { CHAT_QUERY_KEYS } from "@/constants/chat";
import { PROFILE_QUERY_KEYS } from "@/constants/profile";
import { ACCOUNT_TYPES } from "@/constants";
import { TabScreenWrapper } from "@/components/navigation/TabScreenWrapper";
import type { ProfileUser } from "@/types/profile";

type NetworkView = "messages" | "people";

const GROUP_TYPE_OPTIONS = [
  { key: "INVESTOR", label: "Investor", accountType: ACCOUNT_TYPES.INVESTOR },
  { key: "ENTREPRENEUR", label: "Entrepreneur", accountType: ACCOUNT_TYPES.ENTREPRENEUR },
  { key: "BUSINESSMAN", label: "Businessman", accountType: ACCOUNT_TYPES.BUSINESSMAN },
  { key: "USER", label: "User", accountType: ACCOUNT_TYPES.USER },
] as const;

const BROWSE_FILTERS = [
  { id: "all", label: "All Users" },
  ...GROUP_TYPE_OPTIONS.map((item) => ({
    id: item.accountType,
    label: item.label,
  })),
];

const selectedSegmentShadow = {
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.1,
  shadowRadius: 2,
  elevation: 2,
} as const;

function matchesAccountType(userType: string | undefined, filter?: string) {
  if (!filter) return true;
  return userType?.toLowerCase() === filter.toLowerCase();
}

export default function NetworkScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?._id ?? user?.id;
  const [view, setView] = useState<NetworkView>("messages");
  const [search, setSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [accountFilter, setAccountFilter] = useState<string | undefined>();
  const [groupMode, setGroupMode] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [groupName, setGroupName] = useState("");
  const [creatingGroup, setCreatingGroup] = useState(false);

  const conversationsQuery = useQuery({
    queryKey: CHAT_QUERY_KEYS.conversations(userId ?? ""),
    queryFn: () => fetchConversations(userId!),
    enabled: !!userId && view === "messages",
  });

  const usersQuery = useQuery({
    queryKey: [...PROFILE_QUERY_KEYS.allUsers(searchQuery), accountFilter ?? "all"],
    queryFn: () =>
      fetchAllUsers({
        limit: 30,
        q: searchQuery || undefined,
        ...(accountFilter ? { accountType: accountFilter } : {}),
      }),
    enabled: view === "people",
  });

  const users = (usersQuery.data?.data ?? []).filter(
    (u: ProfileUser) => String(u._id) !== String(userId)
  );

  const handleSearch = () => setSearchQuery(search.trim());

  const resetGroupSelection = () => {
    setSelectedTypes([]);
    setSelectedUserIds([]);
    setGroupName("");
  };

  const exitGroupMode = () => {
    setGroupMode(false);
    resetGroupSelection();
  };

  const handleToggleType = (typeKey: string, accountType: string) => {
    setSelectedTypes((prev) => {
      if (prev.includes(typeKey)) {
        setSelectedUserIds((ids) =>
          ids.filter(
            (id) =>
              !users.some(
                (userItem) =>
                  userItem._id === id &&
                  matchesAccountType(userItem.accountType, accountType)
              )
          )
        );
        return prev.filter((item) => item !== typeKey);
      }

      const typeUserIds = users
        .filter((userItem) => matchesAccountType(userItem.accountType, accountType))
        .map((userItem) => userItem._id);
      setSelectedUserIds((ids) => [...new Set([...ids, ...typeUserIds])]);
      return [...prev, typeKey];
    });
  };

  const handleToggleUser = (id: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreateGroup = async () => {
    if (selectedTypes.length === 0 && selectedUserIds.length === 0) {
      Alert.alert("Select members", "Tick a user type or select people for the group.");
      return;
    }

    setCreatingGroup(true);
    try {
      const conversation = await createGroupChat({
        name: groupName.trim() || undefined,
        accountTypes: selectedTypes,
        participantIds: selectedUserIds,
      });
      exitGroupMode();
      router.push(`/chat/group/${conversation._id}`);
    } catch (err) {
      Alert.alert(
        "Could not create group",
        err instanceof Error ? err.message : "Please try again"
      );
    } finally {
      setCreatingGroup(false);
    }
  };

  const renderUser = useCallback(
    ({ item }: { item: ProfileUser }) => {
      const selected = selectedUserIds.includes(item._id);
      return (
        <Pressable
          onPress={() =>
            groupMode
              ? handleToggleUser(item._id)
              : router.push(`/network/user/${item._id}`)
          }
          className={`flex-row items-center px-4 py-3 bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 ${
            groupMode && selected ? "bg-brand-50/40 dark:bg-brand-900/20" : ""
          }`}
        >
          {groupMode ? (
            <View
              className={`w-6 h-6 rounded-md border items-center justify-center mr-1 ${
                selected
                  ? "bg-brand-500 border-brand-500"
                  : "border-slate-300 dark:border-slate-600"
              }`}
            >
              {selected ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
            </View>
          ) : null}
          <Avatar uri={item.profilePhoto} name={item.fullName} size={44} />
          <View className="ml-3 flex-1">
            <Text className="font-semibold text-slate-900 dark:text-white">
              {item.fullName}
            </Text>
            <Text className="text-xs text-slate-400">@{item.userId}</Text>
            {item.accountType ? (
              <Text className="text-xs text-brand-500 mt-0.5">{item.accountType}</Text>
            ) : null}
          </View>
          {!groupMode ? (
            <Pressable
              onPress={() => router.push(`/chat/${item._id}`)}
              className="px-3 py-1.5 bg-brand-50 rounded-lg"
            >
              <Text className="text-brand-500 text-sm font-medium">Chat</Text>
            </Pressable>
          ) : null}
        </Pressable>
      );
    },
    [router, groupMode, selectedUserIds]
  );

  const selectionLabel =
    selectedTypes.length > 0
      ? `${selectedTypes.length} type${selectedTypes.length > 1 ? "s" : ""}`
      : `${selectedUserIds.length} selected`;

  return (
    <TabScreenWrapper>
      <View className="px-4 pt-2 pb-3">
        <Text className="text-2xl font-bold text-slate-900 dark:text-white">
          Network
        </Text>
        <Text className="text-slate-500 mt-1">Messages & discover people</Text>
      </View>

      <View className="flex-row mx-4 mb-3 bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
        {(["messages", "people"] as NetworkView[]).map((v) => (
          <Pressable
            key={v}
            onPress={() => setView(v)}
            className={`flex-1 py-2.5 rounded-lg items-center ${
              view === v ? "bg-white dark:bg-slate-700" : ""
            }`}
            style={view === v ? selectedSegmentShadow : undefined}
          >
            <Text
              className={`text-sm font-medium ${
                view === v ? "text-brand-500" : "text-slate-500"
              }`}
            >
              {v === "messages" ? "Messages" : "People"}
            </Text>
          </Pressable>
        ))}
      </View>

      {view === "people" ? (
        <>
          <View className="px-4 mb-3 flex-row items-center justify-between gap-3">
            <Text className="text-sm text-slate-500 flex-1">
              {groupMode
                ? "Tick user types or select people, then start a group chat"
                : "Find people to connect with"}
            </Text>
            <Pressable
              onPress={() => (groupMode ? exitGroupMode() : setGroupMode(true))}
              className={`px-3 py-2 rounded-xl flex-row items-center gap-1.5 ${
                groupMode ? "bg-slate-200 dark:bg-slate-700" : "bg-brand-500"
              }`}
            >
              <Ionicons
                name="people"
                size={16}
                color={groupMode ? "#64748b" : "#fff"}
              />
              <Text
                className={`text-xs font-semibold ${
                  groupMode ? "text-slate-600 dark:text-slate-200" : "text-white"
                }`}
              >
                {groupMode ? "Cancel" : "Group chat"}
              </Text>
            </Pressable>
          </View>

          <View className="flex-row items-center mx-4 mb-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-600 px-3">
            <Ionicons name="search" size={18} color="#94A3B8" />
            <TextInput
              value={search}
              onChangeText={setSearch}
              onSubmitEditing={handleSearch}
              placeholder="Search by name or @userId..."
              placeholderTextColor="#94A3B8"
              returnKeyType="search"
              className="flex-1 py-3 px-3 text-slate-900 dark:text-white"
            />
          </View>

          {groupMode ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 8, marginBottom: 8 }}
            >
              {GROUP_TYPE_OPTIONS.map((item) => {
                const selected = selectedTypes.includes(item.key);
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => handleToggleType(item.key, item.accountType)}
                    className={`px-3 py-2 rounded-full border flex-row items-center gap-2 ${
                      selected
                        ? "bg-brand-500 border-brand-500"
                        : "bg-white dark:bg-slate-800 border-slate-200"
                    }`}
                  >
                    <View
                      className={`w-4 h-4 rounded border items-center justify-center ${
                        selected
                          ? "bg-white border-white"
                          : "border-slate-300 dark:border-slate-500"
                      }`}
                    >
                      {selected ? (
                        <Ionicons name="checkmark" size={10} color="#0A66C2" />
                      ) : null}
                    </View>
                    <Text
                      className={`text-xs font-medium ${
                        selected ? "text-white" : "text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 8, marginBottom: 8 }}
          >
            {BROWSE_FILTERS.map((item) => (
              <Pressable
                key={item.id}
                onPress={() =>
                  setAccountFilter(item.id === "all" ? undefined : item.id)
                }
                className={`px-3 py-1.5 rounded-full border ${
                  (item.id === "all" && !accountFilter) || accountFilter === item.id
                    ? "bg-brand-500 border-brand-500"
                    : "bg-white dark:bg-slate-800 border-slate-200"
                }`}
              >
                <Text
                  className={`text-xs font-medium ${
                    (item.id === "all" && !accountFilter) || accountFilter === item.id
                      ? "text-white"
                      : "text-slate-600"
                  }`}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </>
      ) : null}

      {view === "messages" ? (
        conversationsQuery.isLoading ? (
          <ActivityIndicator className="mt-12" color="#0A66C2" />
        ) : (
          <FlatList
            data={conversationsQuery.data ?? []}
            keyExtractor={(item) => item._id}
            refreshControl={
              <RefreshControl
                refreshing={conversationsQuery.isRefetching}
                onRefresh={() => conversationsQuery.refetch()}
                tintColor="#0A66C2"
              />
            }
            ListEmptyComponent={
              <View className="items-center py-16 px-6">
                <Ionicons name="chatbubbles-outline" size={48} color="#94A3B8" />
                <Text className="text-slate-400 text-center mt-4">
                  No conversations yet. Find people in the People tab and start chatting.
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <ConversationRow
                conversation={item}
                myId={userId!}
                onPress={({ id, isGroup }) =>
                  router.push(isGroup ? `/chat/group/${id}` : `/chat/${id}`)
                }
              />
            )}
          />
        )
      ) : usersQuery.isLoading ? (
        <ActivityIndicator className="mt-12" color="#0A66C2" />
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item._id}
          renderItem={renderUser}
          contentContainerStyle={{ paddingBottom: groupMode ? 120 : 0 }}
          refreshControl={
            <RefreshControl
              refreshing={usersQuery.isRefetching}
              onRefresh={() => usersQuery.refetch()}
              tintColor="#0A66C2"
            />
          }
          ListEmptyComponent={
            <Text className="text-slate-400 text-center py-16">
              No users found
            </Text>
          }
        />
      )}

      {view === "people" && groupMode ? (
        <View className="absolute bottom-0 left-0 right-0 border-t border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 px-4 py-3">
          <TextInput
            value={groupName}
            onChangeText={setGroupName}
            placeholder="Group name (optional)"
            placeholderTextColor="#94A3B8"
            className="h-11 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white mb-3"
          />
          <View className="flex-row items-center justify-between gap-3">
            <Text className="text-sm text-slate-500">{selectionLabel}</Text>
            <Pressable
              onPress={handleCreateGroup}
              disabled={
                creatingGroup ||
                (selectedTypes.length === 0 && selectedUserIds.length === 0)
              }
              className={`px-4 py-3 rounded-xl ${
                creatingGroup ||
                (selectedTypes.length === 0 && selectedUserIds.length === 0)
                  ? "bg-brand-300"
                  : "bg-brand-500"
              }`}
            >
              <Text className="text-white text-sm font-semibold">
                {creatingGroup ? "Creating..." : "Start group chat"}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </TabScreenWrapper>
  );
}
