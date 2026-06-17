import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Pressable,
  Modal,
} from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, Stack, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useProgramHub } from "@/hooks/useProgramHub";
import { HubTabBar } from "@/components/learn/HubTabBar";
import { ProgressRing } from "@/components/learn/ProgressRing";
import { LearnTabPanel } from "@/components/learn/hub/LearnTabPanel";
import { DoubtsTabPanel } from "@/components/learn/hub/DoubtsTabPanel";
import { CommunityTabPanel } from "@/components/learn/hub/CommunityTabPanel";
import {
  LiveClassesPanel,
  AssignmentsPanel,
  PracticePanel,
} from "@/components/learn/hub/SimpleListPanel";
import { PracticeQuizPanel } from "@/components/learn/hub/PracticeQuizPanel";
import { SkillReviewsSection } from "@/components/learn/SkillReviewsSection";
import { Button } from "@/components/ui/Button";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { useAuth } from "@/hooks/useAuth";
import type { QuizQuestion } from "@/types/learn";
import { getEnrollmentProgress } from "@/types/learn";
import { HUB_TABS } from "@/constants/learn";
import { StarRating } from "@/components/learn/StarRating";

export default function CourseHubScreen() {
  const { slug, tab } = useLocalSearchParams<{ slug: string; tab?: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [practiceLoading, setPracticeLoading] = useState(false);
  const [practiceQuestions, setPracticeQuestions] = useState<QuizQuestion[] | null>(
    null
  );

  const {
    program,
    activeTab,
    setActiveTab,
    activeLesson,
    setActiveLesson,
    isEnrolled,
    isLoading,
    error,
    enrollMutation,
    completeMutation,
    handleAskTutor,
    handleAskDoubt,
    handleAiHint,
    handlePostDiscussion,
    handleStartPractice,
    doubts,
    assignments,
    discussions,
    liveClasses,
    gamification,
    doubtsLoading,
  } = useProgramHub(slug ?? "");

  async function onStartQuiz() {
    setPracticeLoading(true);
    try {
      const pack = await handleStartPractice();
      const questions = (pack?.questions ?? []) as QuizQuestion[];
      if (questions.length === 0) {
        setPracticeQuestions([
          {
            _id: "demo-1",
            question: "What is the main goal of this course?",
            options: ["Learn fundamentals", "Skip lessons", "Only watch live", "None"],
            correctIndex: 0,
          },
        ]);
      } else {
        setPracticeQuestions(questions);
      }
    } finally {
      setPracticeLoading(false);
    }
  }

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-brand-900">
        <ActivityIndicator size="large" color="#0A66C2" />
      </View>
    );
  }

  if (error || !program) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-brand-900 px-6">
        <AlertBanner message="Course not found or failed to load." />
        <Pressable onPress={() => router.back()} className="mt-4">
          <Text className="text-brand-500 font-medium">Go back</Text>
        </Pressable>
      </View>
    );
  }

  const enrollment =
    completeMutation.data ?? enrollMutation.data ?? program.enrollment;
  const progress = getEnrollmentProgress(enrollment);
  const mergedProgram = {
    ...program,
    enrollment,
  };
  const skillId = program.skillId
    ? String(program.skillId)
    : null;
  const isInstructor = Boolean(
    user &&
      String(program.instructorId?._id ?? program.instructorId) ===
        String(user._id ?? user.id)
  );
  const hubTabs = isEnrolled
    ? HUB_TABS
    : HUB_TABS.filter((t) => t.id === "learn" || t.id === "reviews");
  const showHubTabs = isEnrolled || Boolean(skillId);

  useEffect(() => {
    if (tab === "reviews" && skillId) {
      setActiveTab("reviews");
    }
  }, [tab, skillId]);

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: program.title,
          headerBackTitle: "Back",
        }}
      />
      <View className="flex-1 bg-slate-50 dark:bg-brand-900">
        <ScrollView
          stickyHeaderIndices={[1]}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}
        >
          <View className="bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700">
            {program.thumbnailUrl ? (
              <Image
                source={{ uri: program.thumbnailUrl }}
                style={{ width: "100%", height: 140 }}
                contentFit="cover"
              />
            ) : null}
            <View className="px-4 py-4">
              <View className="flex-row flex-wrap gap-2 mb-2">
                {program.category ? (
                  <View className="px-2 py-1 bg-brand-50 rounded-full">
                    <Text className="text-xs font-medium text-brand-600">
                      {program.category}
                    </Text>
                  </View>
                ) : null}
                {program.level ? (
                  <View className="px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded-full">
                    <Text className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {program.level}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text className="text-xl font-bold text-slate-900 dark:text-white">
                {program.title}
              </Text>
              {program.description ? (
                <Text className="text-sm text-slate-500 mt-2" numberOfLines={3}>
                  {program.description}
                </Text>
              ) : null}
              {isEnrolled ? (
                <View className="mt-4">
                  <View className="flex-row items-center gap-4">
                    <ProgressRing percent={progress} label="Progress" />
                    <View>
                      <View className="flex-row items-center">
                        <Ionicons name="flame" size={16} color="#F97316" />
                        <Text className="text-sm text-slate-600 dark:text-slate-300 ml-1">
                          {gamification?.streak ?? 0} day streak
                        </Text>
                      </View>
                      <View className="flex-row items-center mt-1">
                        <Ionicons name="trophy" size={16} color="#0A66C2" />
                        <Text className="text-sm text-slate-600 dark:text-slate-300 ml-1">
                          {gamification?.xp ?? 0} XP
                        </Text>
                      </View>
                    </View>
                  </View>
                  {skillId && !isInstructor ? (
                    <Pressable
                      onPress={() => setActiveTab("reviews")}
                      className="mt-4 self-start flex-row items-center rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2"
                    >
                      <Ionicons name="star" size={16} color="#FBBF24" />
                      <Text className="ml-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                        Rate this course
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : (
                <View className="mt-4">
                  {!isEnrolled && skillId ? (
                    <View className="mb-4">
                      <StarRating
                        value={program.averageRating ?? program.rating ?? 0}
                        size="md"
                        showValue
                        reviewCount={program.reviewCount ?? 0}
                      />
                      <Pressable onPress={() => setActiveTab("reviews")} className="mt-2">
                        <Text className="text-sm font-medium text-brand-500">
                          Read learner reviews before you enroll →
                        </Text>
                      </Pressable>
                    </View>
                  ) : null}
                  <Text className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                    {program.isPaid && program.price
                      ? `₹${program.price}`
                      : "Free to enroll"}
                  </Text>
                  <Button
                    title="Enroll Now"
                    onPress={() => enrollMutation.mutate()}
                    loading={enrollMutation.isPending}
                  />
                  {enrollMutation.error ? (
                    <Text className="text-red-500 text-sm mt-2">
                      {enrollMutation.error instanceof Error
                        ? enrollMutation.error.message
                        : "Enrollment failed"}
                    </Text>
                  ) : null}
                </View>
              )}
            </View>
          </View>

          {showHubTabs ? (
            <HubTabBar active={activeTab} onChange={setActiveTab} tabs={hubTabs} />
          ) : null}

          <View className="min-h-[400px] pt-2">
            {activeTab === "learn" ? (
              <LearnTabPanel
                program={mergedProgram}
                activeLesson={activeLesson}
                onSelectLesson={setActiveLesson}
                onCompleteLesson={(lessonId) => {
                  if (isEnrolled) completeMutation.mutate(lessonId);
                }}
                onAskTutor={isEnrolled ? handleAskTutor : async () => undefined}
                completing={completeMutation.isPending}
                isPreviewMode={!isEnrolled}
              />
            ) : null}
            {isEnrolled && activeTab === "live" ? (
              <LiveClassesPanel classes={liveClasses} />
            ) : null}
            {isEnrolled && activeTab === "doubts" ? (
              <DoubtsTabPanel
                doubts={doubts}
                onAsk={handleAskDoubt}
                onAiHint={handleAiHint}
                loading={doubtsLoading}
              />
            ) : null}
            {isEnrolled && activeTab === "assignments" ? (
              <AssignmentsPanel assignments={assignments} />
            ) : null}
            {isEnrolled && activeTab === "practice" ? (
              <PracticePanel onStartQuiz={onStartQuiz} loading={practiceLoading} />
            ) : null}
            {isEnrolled && activeTab === "community" ? (
              <CommunityTabPanel
                discussions={discussions}
                onPost={handlePostDiscussion}
              />
            ) : null}
            {activeTab === "reviews" ? (
              skillId ? (
                <View className="px-4">
                  <SkillReviewsSection
                    skillId={skillId}
                    userId={user?._id ?? user?.id}
                    isOwner={isInstructor}
                    canReview={isEnrolled && !isInstructor}
                    initialAverage={program.averageRating ?? program.rating ?? 0}
                    initialCount={program.reviewCount ?? 0}
                  />
                </View>
              ) : (
                <View className="px-4 py-6">
                  <Text className="text-sm text-slate-500">
                    Reviews are not available for this course yet.
                  </Text>
                </View>
              )
            ) : null}
          </View>
        </ScrollView>
      </View>

      <Modal visible={!!practiceQuestions} animationType="slide" statusBarTranslucent>
        {practiceQuestions ? (
          <PracticeQuizPanel
            questions={practiceQuestions}
            onClose={() => setPracticeQuestions(null)}
          />
        ) : null}
      </Modal>
    </>
  );
}
