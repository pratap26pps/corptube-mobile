import { useState } from "react";
import { View, Text, TextInput, ScrollView, Alert } from "react-native";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/feed/Avatar";
import { formatFeedTime } from "@/utils/feed";
import type { Discussion } from "@/types/learn";

interface CommunityTabPanelProps {
  discussions: Discussion[];
  onPost: (message: string) => Promise<void>;
}

export function CommunityTabPanel({ discussions, onPost }: CommunityTabPanelProps) {
  const [message, setMessage] = useState("");
  const [posting, setPosting] = useState(false);

  async function handlePost() {
    if (!message.trim()) return;
    setPosting(true);
    try {
      await onPost(message.trim());
      setMessage("");
    } catch (err) {
      Alert.alert(
        "Could not post",
        err instanceof Error ? err.message : "Please try again."
      );
    } finally {
      setPosting(false);
    }
  }

  return (
    <ScrollView className="px-4" showsVerticalScrollIndicator={false}>
      <View className="flex-row items-end gap-2 mb-4">
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Share with classmates..."
          placeholderTextColor="#94A3B8"
          multiline
          className="flex-1 border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-slate-900 dark:text-white min-h-[44px] bg-white dark:bg-slate-800"
        />
        <Button title="Post" onPress={handlePost} loading={posting} size="sm" />
      </View>

      {discussions.length === 0 ? (
        <Text className="text-slate-400 text-center py-8">
          Start the discussion!
        </Text>
      ) : (
        discussions.map((d) => {
          const author = d.authorId ?? d.userId;
          const content = d.body ?? d.message ?? "";
          return (
          <View
            key={d._id}
            className="flex-row mb-3 bg-white dark:bg-slate-800 rounded-2xl p-3 border border-slate-100 dark:border-slate-700"
          >
            <Avatar
              uri={author?.profilePhoto}
              name={author?.fullName}
              size={36}
            />
            <View className="ml-3 flex-1">
              <View className="flex-row items-center justify-between">
                <Text className="font-medium text-slate-900 dark:text-white text-sm">
                  {author?.fullName ?? "Student"}
                </Text>
                <Text className="text-xs text-slate-400">
                  {formatFeedTime(d.createdAt)}
                </Text>
              </View>
              {d.topic ? (
                <Text className="font-semibold text-slate-900 dark:text-white text-sm mt-1">
                  {d.topic}
                </Text>
              ) : null}
              <Text className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                {content}
              </Text>
            </View>
          </View>
          );
        })
      )}
    </ScrollView>
  );
}
