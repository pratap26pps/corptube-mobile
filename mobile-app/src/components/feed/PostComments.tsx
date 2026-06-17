import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import { useMutation } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { Avatar } from "@/components/feed/Avatar";
import { addComment } from "@/services/interactions.service";
import { ModerationFeedbackPanel } from "@/components/moderation/ModerationFeedbackPanel";
import { ModerationBlockedError, type ModerationFeedback } from "@/types/moderation";
import { formatFeedTime } from "@/utils/feed";
import type { FeedAuthor } from "@/types/api";
import type { PostComment } from "@/types/feed";

function getCommentAuthor(comment: PostComment): FeedAuthor | null {
  if (!comment.user || typeof comment.user === "string") return null;
  return comment.user;
}

interface PostCommentsProps {
  postId: string;
  userId?: string;
  comments?: PostComment[];
  totalComments?: number;
  onCommentAdded: (comment: PostComment) => void;
  onRequireAuth: () => void;
}

export function PostComments({
  postId,
  userId,
  comments = [],
  totalComments = 0,
  onCommentAdded,
  onRequireAuth,
}: PostCommentsProps) {
  const [text, setText] = useState("");
  const [modFeedback, setModFeedback] = useState<ModerationFeedback | null>(null);
  const [commentError, setCommentError] = useState<string | null>(null);

  const commentMutation = useMutation({
    mutationFn: (body: string) => {
      if (!userId) throw new Error("Login required");
      return addComment(userId, postId, body);
    },
    onSuccess: (comment) => {
      onCommentAdded(comment);
      setText("");
      setModFeedback(null);
      setCommentError(null);
      Keyboard.dismiss();
    },
    onError: (err) => {
      if (err instanceof ModerationBlockedError) {
        setModFeedback(err.feedback);
        setCommentError(err.message);
      } else {
        setModFeedback(null);
        setCommentError(err instanceof Error ? err.message : "Could not post comment.");
      }
    },
  });

  function handleSubmit() {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (!userId) {
      onRequireAuth();
      return;
    }
    commentMutation.mutate(trimmed);
  }

  const count = Math.max(totalComments, comments.length);

  return (
    <View className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-700">
      <Text className="text-base font-bold text-slate-900 dark:text-white mb-3">
        Comments {count > 0 ? `(${count})` : ""}
      </Text>

      {comments.length === 0 ? (
        <Text className="text-slate-400 text-sm mb-4">
          No comments yet. Start the conversation.
        </Text>
      ) : (
        <View className="mb-4 gap-4">
          {comments.map((comment) => {
            const author = getCommentAuthor(comment);
            return (
              <View key={comment._id} className="flex-row">
                <Avatar
                  uri={author?.profilePhoto}
                  name={author?.fullName}
                  size={36}
                />
                <View className="ml-3 flex-1 bg-slate-50 dark:bg-slate-900/60 rounded-2xl px-3 py-2.5">
                  <View className="flex-row items-center justify-between">
                    <Text className="font-semibold text-slate-900 dark:text-white text-sm">
                      {author?.fullName ?? "User"}
                    </Text>
                    <Text className="text-xs text-slate-400">
                      {formatFeedTime(comment.createdAt)}
                    </Text>
                  </View>
                  <Text className="text-slate-700 dark:text-slate-300 mt-1 leading-5">
                    {comment.text}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {modFeedback ? (
        <ModerationFeedbackPanel message={commentError ?? undefined} feedback={modFeedback} />
      ) : commentError ? (
        <Text className="text-red-500 text-xs mb-3">{commentError}</Text>
      ) : null}

      <View className="flex-row items-end gap-2">
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Write a comment..."
          placeholderTextColor="#94A3B8"
          multiline
          maxLength={500}
          className="flex-1 min-h-[44px] max-h-28 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-slate-900 dark:text-white bg-white dark:bg-slate-800"
          onSubmitEditing={handleSubmit}
          returnKeyType="send"
        />
        <Pressable
          onPress={handleSubmit}
          disabled={!text.trim() || commentMutation.isPending}
          className={`w-11 h-11 rounded-xl items-center justify-center ${
            text.trim() ? "bg-brand-500" : "bg-slate-200 dark:bg-slate-700"
          }`}
          accessibilityLabel="Post comment"
        >
          {commentMutation.isPending ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Ionicons
              name="send"
              size={18}
              color={text.trim() ? "#fff" : "#94A3B8"}
            />
          )}
        </Pressable>
      </View>
    </View>
  );
}
