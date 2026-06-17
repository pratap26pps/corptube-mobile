import {
  View,
  Text,
  Modal,
  FlatList,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Avatar } from "@/components/feed/Avatar";
import type { ProfileUser } from "@/types/profile";

interface UserListModalProps {
  visible: boolean;
  title: string;
  users: ProfileUser[];
  loading?: boolean;
  onClose: () => void;
  onSelectUser: (user: ProfileUser) => void;
}

export function UserListModal({
  visible,
  title,
  users,
  loading,
  onClose,
  onSelectUser,
}: UserListModalProps) {
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 justify-end bg-black/40">
        <View className="bg-white dark:bg-slate-900 rounded-t-3xl max-h-[70%]">
          <View className="flex-row items-center justify-between px-4 py-4 border-b border-slate-200 dark:border-slate-700">
            <Text className="text-lg font-bold text-slate-900 dark:text-white">
              {title}
            </Text>
            <Pressable onPress={onClose} hitSlop={12}>
              <Ionicons name="close" size={24} color="#64748B" />
            </Pressable>
          </View>
          {loading ? (
            <ActivityIndicator className="py-12" color="#0A66C2" />
          ) : (
            <FlatList
              data={users}
              keyExtractor={(item) => item._id}
              contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
              ListEmptyComponent={
                <Text className="text-slate-400 text-center py-8">
                  No users to show
                </Text>
              }
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => onSelectUser(item)}
                  className="flex-row items-center py-3 border-b border-slate-100 dark:border-slate-800"
                >
                  <Avatar
                    uri={item.profilePhoto}
                    name={item.fullName}
                    size={40}
                  />
                  <View className="ml-3 flex-1">
                    <Text className="font-medium text-slate-900 dark:text-white">
                      {item.fullName}
                    </Text>
                    <Text className="text-xs text-slate-400">@{item.userId}</Text>
                  </View>
                </Pressable>
              )}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}
