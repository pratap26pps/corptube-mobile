import { View, Text, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/ui/Button";
import type { LiveClass, Assignment } from "@/types/learn";

export function LiveClassesPanel({ classes }: { classes: LiveClass[] }) {
  return (
    <ScrollView className="px-4" showsVerticalScrollIndicator={false}>
      {classes.length === 0 ? (
        <Text className="text-slate-400 text-center py-12">No live classes scheduled</Text>
      ) : (
        classes.map((c) => (
          <View
            key={c._id}
            className="flex-row items-center bg-white dark:bg-slate-800 rounded-2xl p-4 mb-3 border border-slate-100 dark:border-slate-700"
          >
            <View className="w-10 h-10 rounded-full bg-red-100 items-center justify-center">
              <Ionicons name="videocam" size={20} color="#DC2626" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="font-semibold text-slate-900 dark:text-white">{c.title}</Text>
              <Text className="text-xs text-slate-500 mt-0.5">
                {new Date(c.scheduledAt).toLocaleString()}
              </Text>
            </View>
            <View
              className={`px-2 py-1 rounded-full ${
                c.status === "live" ? "bg-red-500" : "bg-slate-200"
              }`}
            >
              <Text
                className={`text-xs font-medium ${
                  c.status === "live" ? "text-white" : "text-slate-600"
                }`}
              >
                {c.status ?? "scheduled"}
              </Text>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

export function AssignmentsPanel({ assignments }: { assignments: Assignment[] }) {
  return (
    <ScrollView className="px-4" showsVerticalScrollIndicator={false}>
      {assignments.length === 0 ? (
        <Text className="text-slate-400 text-center py-12">No assignments yet</Text>
      ) : (
        assignments.map((a) => (
          <View
            key={a._id}
            className="bg-white dark:bg-slate-800 rounded-2xl p-4 mb-3 border border-slate-100 dark:border-slate-700"
          >
            <Text className="font-semibold text-slate-900 dark:text-white">{a.title}</Text>
            {a.description ? (
              <Text className="text-sm text-slate-500 mt-1" numberOfLines={2}>
                {a.description}
              </Text>
            ) : null}
            <View className="flex-row items-center justify-between mt-3">
              {a.dueDate ? (
                <Text className="text-xs text-slate-400">
                  Due {new Date(a.dueDate).toLocaleDateString()}
                </Text>
              ) : (
                <View />
              )}
              <Text className="text-xs font-medium text-brand-500">
                {a.submission?.status ?? "Not submitted"}
              </Text>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

export function PracticePanel({
  onStartQuiz,
  loading,
}: {
  onStartQuiz: () => void;
  loading?: boolean;
}) {
  return (
    <View className="px-4 py-8 items-center">
      <Ionicons name="bulb" size={48} color="#0A66C2" />
      <Text className="text-lg font-bold text-slate-900 dark:text-white mt-4">
        Practice Quiz
      </Text>
      <Text className="text-slate-500 text-center mt-2 mb-6 px-4">
        Test your knowledge with AI-generated practice questions
      </Text>
      <View className="w-full">
        <Button
          title={loading ? "Loading..." : "Start Practice Quiz"}
          onPress={onStartQuiz}
          disabled={loading}
        />
      </View>
    </View>
  );
}
