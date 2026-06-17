import { useState } from "react";
import { View, Text, TextInput, ScrollView, Pressable, Alert, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/ui/Button";
import type { Doubt } from "@/types/learn";

interface DoubtsTabPanelProps {
  doubts: Doubt[];
  onAsk: (title: string, body: string) => Promise<void>;
  onAiHint: (title: string, body: string) => Promise<string>;
  loading?: boolean;
}

export function DoubtsTabPanel({
  doubts,
  onAsk,
  onAiHint,
  loading,
}: DoubtsTabPanelProps) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [hint, setHint] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);

  async function handleSubmit() {
    if (!title.trim() || !body.trim()) return;
    setSubmitting(true);
    try {
      await onAsk(title.trim(), body.trim());
      setTitle("");
      setBody("");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleHint() {
    if (!title.trim() && !body.trim()) {
      Alert.alert("Add your doubt", "Enter a topic or description to get an AI hint.");
      return;
    }

    setHintLoading(true);
    setHint("");
    try {
      const h = await onAiHint(title.trim(), body.trim());
      setHint(h);
    } catch (err) {
      Alert.alert(
        "AI hint unavailable",
        err instanceof Error ? err.message : "Please try again."
      );
    } finally {
      setHintLoading(false);
    }
  }

  return (
    <ScrollView className="px-4" showsVerticalScrollIndicator={false}>
      <View className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700 mb-4">
        <Text className="font-semibold text-slate-900 dark:text-white mb-3">
          Ask a doubt
        </Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Topic / title"
          placeholderTextColor="#94A3B8"
          className="border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2 mb-2 text-slate-900 dark:text-white"
        />
        <TextInput
          value={body}
          onChangeText={setBody}
          placeholder="Describe your doubt..."
          placeholderTextColor="#94A3B8"
          multiline
          className="border border-slate-200 dark:border-slate-600 rounded-xl p-3 mb-3 text-slate-900 dark:text-white min-h-[80px]"
        />
        <View className="flex-row gap-2">
          <Button
            title="Post Doubt"
            onPress={handleSubmit}
            loading={submitting}
            className="flex-1"
            size="sm"
          />
          <Pressable
            onPress={handleHint}
            disabled={hintLoading}
            className="flex-row items-center px-4 py-2 rounded-xl bg-brand-50 dark:bg-slate-700 border border-brand-200"
          >
            {hintLoading ? (
              <ActivityIndicator size="small" color="#0A66C2" />
            ) : (
              <Ionicons name="sparkles" size={16} color="#0A66C2" />
            )}
            <Text className="text-brand-500 font-medium ml-1 text-sm">
              {hintLoading ? "Thinking…" : "AI Hint"}
            </Text>
          </Pressable>
        </View>
        {hint ? (
          <View className="mt-3 p-3 bg-amber-50 dark:bg-amber-950 rounded-xl">
            <Text className="text-sm text-amber-800 dark:text-amber-200">{hint}</Text>
          </View>
        ) : null}
      </View>

      {loading ? (
        <Text className="text-slate-400 text-center py-8">Loading doubts...</Text>
      ) : doubts.length === 0 ? (
        <Text className="text-slate-400 text-center py-8">No doubts yet. Ask the first one!</Text>
      ) : (
        doubts.map((d) => (
          <View
            key={d._id}
            className="bg-white dark:bg-slate-800 rounded-2xl p-4 mb-3 border border-slate-100 dark:border-slate-700"
          >
            <View className="flex-row items-center justify-between mb-2">
              <Text className="font-semibold text-slate-900 dark:text-white flex-1">
                {d.title}
              </Text>
              <View
                className={`px-2 py-0.5 rounded-full ${
                  d.status === "answered" ? "bg-emerald-100" : "bg-amber-100"
                }`}
              >
                <Text className="text-xs font-medium text-slate-700">
                  {d.status ?? "open"}
                </Text>
              </View>
            </View>
            <Text className="text-sm text-slate-600 dark:text-slate-300">{d.body}</Text>
            {d.answers?.map((a, i) => (
              <View key={i} className="mt-2 pl-3 border-l-2 border-brand-300">
                <Text className="text-sm text-slate-700 dark:text-slate-200">{a.body}</Text>
              </View>
            ))}
          </View>
        ))
      )}
    </ScrollView>
  );
}
