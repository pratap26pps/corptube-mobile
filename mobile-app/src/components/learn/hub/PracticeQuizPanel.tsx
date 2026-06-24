import { useState } from "react";
import { View, Text, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/Button";
import type { QuizQuestion } from "@/types/learn";

interface QuizReviewItem {
  questionId: string;
  question: string;
  correct: boolean;
  lessonTitle?: string;
  options?: string[];
  correctIndex?: number;
}

interface QuizResult {
  score: number;
  maxScore: number;
  percent: number;
  xpEarned: number;
  passed: boolean;
  review?: QuizReviewItem[];
}

interface PracticeQuizPanelProps {
  questions: QuizQuestion[];
  onClose: () => void;
  onContinue: () => void;
  onSubmit: (
    answers: { questionId: string; selectedIndex: number }[]
  ) => Promise<QuizResult>;
}

export function PracticeQuizPanel({
  questions,
  onClose,
  onContinue,
  onSubmit,
}: PracticeQuizPanelProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);

  function selectAnswer(questionId: string, optionIndex: number) {
    if (result) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  }

  const allAnswered = questions.every((q) => {
    const id = String(q.id ?? q._id);
    return answers[id] !== undefined;
  });

  async function handleSubmit() {
    if (!allAnswered || submitting) return;
    setSubmitting(true);
    try {
      const payload = questions.map((q) => ({
        questionId: String(q.id ?? q._id),
        selectedIndex: answers[String(q.id ?? q._id)],
      }));
      const data = await onSubmit(payload);
      setResult(data);
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 dark:bg-brand-900" edges={["top", "bottom"]}>
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <Text className="font-bold text-lg text-slate-900 dark:text-white">Quiz results</Text>
          <Pressable onPress={onClose} hitSlop={12}>
            <Ionicons name="close" size={24} color="#64748B" />
          </Pressable>
        </View>
        <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingVertical: 16 }}>
          <View className="items-center py-4 mb-4">
            <Text className="text-2xl font-bold text-brand-500">
              {result.score} / {result.maxScore}
            </Text>
            <Text className="text-slate-500 mt-1">{result.percent}% · +{result.xpEarned} XP</Text>
          </View>
          {result.review?.map((item) => (
            <View
              key={item.questionId}
              className={`rounded-2xl p-4 mb-3 border ${
                item.correct
                  ? "bg-emerald-50 border-emerald-200"
                  : "bg-red-50 border-red-200"
              }`}
            >
              {item.lessonTitle ? (
                <Text className="text-xs text-slate-500 mb-1">{item.lessonTitle}</Text>
              ) : null}
              <Text className="font-medium text-slate-900">{item.question}</Text>
              {!item.correct && item.options?.[item.correctIndex ?? 0] ? (
                <Text className="text-xs text-slate-600 mt-2">
                  Correct: {item.options[item.correctIndex ?? 0]}
                </Text>
              ) : null}
            </View>
          ))}
        </ScrollView>
        <View className="px-4 py-3 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 gap-2">
          <Button title="Back to practice hub" variant="secondary" onPress={onClose} />
          <Button title="Continue next practice" onPress={onContinue} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-brand-900" edges={["top", "bottom"]}>
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        <Text className="font-bold text-lg text-slate-900 dark:text-white">Practice Quiz</Text>
        <Pressable onPress={onClose} hitSlop={12}>
          <Ionicons name="close" size={24} color="#64748B" />
        </Pressable>
      </View>

      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingVertical: 16 }}>
        {questions.map((q, qIndex) => {
          const qid = String(q.id ?? q._id ?? qIndex);
          return (
            <View
              key={qid}
              className="bg-white dark:bg-slate-800 rounded-2xl p-4 mb-4 border border-slate-100 dark:border-slate-700"
            >
              <Text className="font-semibold text-slate-900 dark:text-white mb-3">
                {qIndex + 1}. {q.question}
              </Text>
              {q.options.map((opt, optIndex) => {
                const selected = answers[qid] === optIndex;
                return (
                  <Pressable
                    key={optIndex}
                    onPress={() => selectAnswer(qid, optIndex)}
                    className={`p-3 mb-2 rounded-xl border ${
                      selected
                        ? "bg-brand-50 border-brand-400"
                        : "border-slate-200 dark:border-slate-600"
                    }`}
                  >
                    <Text className="text-sm text-slate-800 dark:text-slate-200">{opt}</Text>
                  </Pressable>
                );
              })}
            </View>
          );
        })}
      </ScrollView>

      <View className="px-4 pt-3 pb-2 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        <Button
          title={submitting ? "Submitting..." : "Submit quiz"}
          onPress={handleSubmit}
          disabled={!allAnswered || submitting}
        />
        {submitting ? <ActivityIndicator className="mt-2" color="#0A66C2" /> : null}
      </View>
    </SafeAreaView>
  );
}
