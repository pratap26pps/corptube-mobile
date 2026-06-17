import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { CourseSection, Lesson } from "@/types/learn";

interface LessonListProps {
  sections: CourseSection[];
  completedLessonIds?: string[];
  activeLessonId?: string;
  onSelectLesson: (lesson: Lesson) => void;
}

export function LessonList({
  sections,
  completedLessonIds = [],
  activeLessonId,
  onSelectLesson,
}: LessonListProps) {
  return (
    <View className="px-4">
      {sections.map((section) => (
        <View key={section._id} className="mb-4">
          <Text className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-2">
            {section.title}
          </Text>
          {section.lessons?.map((lesson, idx) => {
            const completed = completedLessonIds.includes(lesson._id);
            const active = activeLessonId === lesson._id;
            const locked = lesson.locked;

            return (
              <Pressable
                key={lesson._id}
                onPress={() => !locked && onSelectLesson(lesson)}
                disabled={locked}
                className={`flex-row items-center p-3 mb-2 rounded-xl border ${
                  active
                    ? "bg-brand-50 dark:bg-brand-900/30 border-brand-300"
                    : "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700"
                } ${locked ? "opacity-50" : ""}`}
              >
                <View
                  className={`w-8 h-8 rounded-full items-center justify-center ${
                    completed ? "bg-emerald-500" : "bg-slate-100 dark:bg-slate-700"
                  }`}
                >
                  {completed ? (
                    <Ionicons name="checkmark" size={16} color="#fff" />
                  ) : locked ? (
                    <Ionicons name="lock-closed" size={14} color="#94A3B8" />
                  ) : (
                    <Text className="text-xs font-bold text-slate-500">{idx + 1}</Text>
                  )}
                </View>
                <View className="ml-3 flex-1">
                  <Text
                    className={`font-medium ${
                      active
                        ? "text-brand-600 dark:text-brand-400"
                        : "text-slate-900 dark:text-white"
                    }`}
                    numberOfLines={2}
                  >
                    {lesson.title}
                  </Text>
                  {lesson.duration ? (
                    <Text className="text-xs text-slate-400 mt-0.5">
                      {Math.round(lesson.duration / 60)} min
                    </Text>
                  ) : null}
                </View>
                {lesson.videoUrl ? (
                  <Ionicons name="play-circle-outline" size={22} color="#0A66C2" />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
