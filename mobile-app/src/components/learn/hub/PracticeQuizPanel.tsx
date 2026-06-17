import { useState } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/Button";
import type { QuizQuestion } from "@/types/learn";

interface PracticeQuizPanelProps {
  questions: QuizQuestion[];
  onClose: () => void;
}

export function PracticeQuizPanel({ questions, onClose }: PracticeQuizPanelProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const score = questions.reduce((acc, q, i) => {
    if (answers[i] === q.correctIndex) return acc + 1;
    return acc;
  }, 0);

  function selectAnswer(qIndex: number, optionIndex: number) {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qIndex]: optionIndex }));
  }

  return (
    <SafeAreaView
      className="flex-1 bg-slate-50 dark:bg-brand-900"
      edges={["top", "bottom"]}
    >
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        <Text className="font-bold text-lg text-slate-900 dark:text-white">
          Practice Quiz
        </Text>
        <Pressable onPress={onClose} hitSlop={12}>
          <Ionicons name="close" size={24} color="#64748B" />
        </Pressable>
      </View>

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{
          paddingTop: 16,
          paddingBottom: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        {questions.map((q, qIndex) => (
          <View
            key={q._id ?? qIndex}
            className="bg-white dark:bg-slate-800 rounded-2xl p-4 mb-4 border border-slate-100 dark:border-slate-700"
          >
            <Text className="font-semibold text-slate-900 dark:text-white mb-3">
              {qIndex + 1}. {q.question}
            </Text>
            {q.options.map((opt, optIndex) => {
              const selected = answers[qIndex] === optIndex;
              const isCorrect = submitted && optIndex === q.correctIndex;
              const isWrong =
                submitted && selected && optIndex !== q.correctIndex;
              return (
                <Pressable
                  key={optIndex}
                  onPress={() => selectAnswer(qIndex, optIndex)}
                  className={`p-3 mb-2 rounded-xl border ${
                    isCorrect
                      ? "bg-emerald-50 border-emerald-400"
                      : isWrong
                        ? "bg-red-50 border-red-400"
                        : selected
                          ? "bg-brand-50 border-brand-400"
                          : "border-slate-200 dark:border-slate-600"
                  }`}
                >
                  <Text className="text-sm text-slate-800 dark:text-slate-200">
                    {opt}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}

        {submitted ? (
          <View className="items-center py-4">
            <Text className="text-2xl font-bold text-brand-500">
              {score} / {questions.length}
            </Text>
            <Text className="text-slate-500 mt-2">Great effort! Keep practicing.</Text>
          </View>
        ) : null}
      </ScrollView>

      <View className="px-4 pt-3 pb-2 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        {submitted ? (
          <Button title="Done" onPress={onClose} />
        ) : (
          <Button
            title="Submit Answers"
            onPress={() => setSubmitted(true)}
            disabled={Object.keys(answers).length < questions.length}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
