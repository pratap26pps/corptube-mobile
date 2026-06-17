import { useEffect, useRef, useState } from "react";
import { View, Text, TextInput, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LessonList } from "../LessonList";
import { Button } from "@/components/ui/Button";
import { PrivateLessonPlayer } from "@/components/learn/PrivateLessonPlayer";
import type { CourseProgram, Lesson } from "@/types/learn";

interface LearnTabPanelProps {
  program: CourseProgram;
  activeLesson: Lesson | null;
  onSelectLesson: (lesson: Lesson) => void;
  onCompleteLesson: (lessonId: string) => void;
  onAskTutor: (message: string) => Promise<string | void>;
  completing?: boolean;
  /** Preview mode for non-enrolled users (demo lesson only) */
  isPreviewMode?: boolean;
}

export function LearnTabPanel({
  program,
  activeLesson,
  onSelectLesson,
  onCompleteLesson,
  onAskTutor,
  completing,
  isPreviewMode = false,
}: LearnTabPanelProps) {
  const [tutorInput, setTutorInput] = useState("");
  const [tutorReply, setTutorReply] = useState("");
  const [tutorLoading, setTutorLoading] = useState(false);
  const completionRequestedRef = useRef(false);

  const completedIds = program.enrollment?.completedLessons ?? [];
  const sections = program.curriculum ?? [];
  const isLessonCompleted = activeLesson
    ? completedIds.includes(activeLesson._id)
    : false;
  const hasVideo = Boolean(
    activeLesson?.hasVideo || activeLesson?.videoUrl
  );

  useEffect(() => {
    completionRequestedRef.current = false;
  }, [activeLesson?._id]);

  function tryAutoComplete() {
    if (isPreviewMode || !activeLesson || isLessonCompleted || completionRequestedRef.current) return;
    completionRequestedRef.current = true;
    onCompleteLesson(activeLesson._id);
  }

  useEffect(() => {
    if (isPreviewMode || !activeLesson || isLessonCompleted || hasVideo) return;
    const timer = setTimeout(() => tryAutoComplete(), 2000);
    return () => clearTimeout(timer);
  }, [activeLesson?._id, isLessonCompleted, hasVideo]);

  async function handleTutor() {
    if (!tutorInput.trim() || !activeLesson) return;
    setTutorLoading(true);
    try {
      const reply = await onAskTutor(tutorInput.trim());
      if (typeof reply === "string") setTutorReply(reply);
    } finally {
      setTutorLoading(false);
    }
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      {activeLesson ? (
        <View className="mx-4 mb-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden">
          <View className="p-4 border-b border-slate-100 dark:border-slate-700">
            {isPreviewMode ? (
              <Text className="text-sm text-brand-600 font-medium mb-2">
                Free preview — enroll to unlock all lessons.
              </Text>
            ) : null}
            <Text className="font-bold text-slate-900 dark:text-white text-lg">
              {activeLesson.title}
            </Text>
            {activeLesson.description ? (
              <Text className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                {activeLesson.description}
              </Text>
            ) : null}
          </View>
          {hasVideo ? (
            <PrivateLessonPlayer
              lessonId={activeLesson._id}
              title={activeLesson.title}
              hasVideo
              fallbackVideoUrl={activeLesson.videoUrl}
              onWatchThresholdReached={tryAutoComplete}
              watchThresholdDisabled={isPreviewMode || isLessonCompleted || completing}
            />
          ) : null}
          {!isPreviewMode && isLessonCompleted ? (
            <View className="p-4 flex-row items-center">
              <Ionicons name="checkmark-circle" size={20} color="#16A34A" />
              <Text className="text-emerald-600 ml-2 font-medium">Completed</Text>
            </View>
          ) : !isPreviewMode && completing ? (
            <View className="p-4 flex-row items-center">
              <Ionicons name="hourglass-outline" size={20} color="#0A66C2" />
              <Text className="text-brand-600 ml-2 font-medium">Saving progress…</Text>
            </View>
          ) : hasVideo && !isPreviewMode ? (
            <View className="px-4 pb-4">
              <Text className="text-xs text-slate-500 dark:text-slate-400">
                Watch at least 80% of the video to mark this lesson complete.
              </Text>
            </View>
          ) : null}

          {!isPreviewMode ? (
          <View className="p-4 border-t border-slate-100 dark:border-slate-700">
            <View className="flex-row items-center mb-3">
              <Ionicons name="sparkles" size={18} color="#0A66C2" />
              <Text className="font-semibold text-slate-900 dark:text-white ml-2">
                AI Tutor
              </Text>
            </View>
            <TextInput
              value={tutorInput}
              onChangeText={setTutorInput}
              placeholder="Ask a question about this lesson..."
              placeholderTextColor="#94A3B8"
              multiline
              className="border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-slate-900 dark:text-white min-h-[80px] mb-3"
            />
            <Button
              title="Ask AI Tutor"
              onPress={handleTutor}
              loading={tutorLoading}
              disabled={!tutorInput.trim()}
              size="sm"
            />
            {tutorReply ? (
              <View className="mt-3 p-3 bg-brand-50 dark:bg-slate-700 rounded-xl">
                <Text className="text-sm text-slate-700 dark:text-slate-200 leading-5">
                  {tutorReply}
                </Text>
              </View>
            ) : null}
          </View>
          ) : null}
        </View>
      ) : null}

      <LessonList
        sections={sections}
        completedLessonIds={isPreviewMode ? [] : completedIds}
        activeLessonId={activeLesson?._id}
        onSelectLesson={(lesson) => {
          if (isPreviewMode && (lesson.locked || !lesson.isFree)) return;
          onSelectLesson(lesson);
        }}
      />
    </ScrollView>
  );
}
