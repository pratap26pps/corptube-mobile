import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LEARN_QUERY_KEYS } from "@/constants/learn";
import { fetchProgram } from "@/services/learning.service";
import {
  fetchStudentHub,
  fetchDoubts,
  askDoubt,
  aiDoubtHint,
  fetchAssignments,
  fetchDiscussions,
  postDiscussion,
  recordDailyStreak,
  fetchPracticeQuiz,
} from "@/services/learning.service";
import {
  enrollInCourse,
  completeLesson,
  askLessonTutor,
} from "@/services/lms.service";
import type { Lesson, CourseProgram } from "@/types/learn";
import type { HubTabId } from "@/constants/learn";
import { findFirstPreviewLesson } from "@/constants/learn";
import { useAuth } from "@/hooks/useAuth";

export function useProgramHub(slug: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<HubTabId>("learn");
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);

  const programQuery = useQuery({
    queryKey: LEARN_QUERY_KEYS.program(slug),
    queryFn: () => fetchProgram(slug),
    enabled: !!slug,
  });

  const program = programQuery.data;
  const isEnrolled = Boolean(program?.enrollment);
  const isInstructor = Boolean(
    program?.isInstructor ||
      (user &&
        program?.instructorId &&
        String(program.instructorId._id ?? program.instructorId) ===
          String(user._id ?? user.id))
  );
  const canUseHub = isEnrolled || isInstructor;

  const hubQuery = useQuery({
    queryKey: LEARN_QUERY_KEYS.hub(slug),
    queryFn: () => fetchStudentHub(slug),
    enabled: !!slug && canUseHub,
  });

  const doubtsQuery = useQuery({
    queryKey: [...LEARN_QUERY_KEYS.hub(slug), "doubts"],
    queryFn: () => fetchDoubts({ courseId: program!._id }),
    enabled: !!program?._id && canUseHub && activeTab === "doubts",
  });

  const assignmentsQuery = useQuery({
    queryKey: [...LEARN_QUERY_KEYS.hub(slug), "assignments"],
    queryFn: () => fetchAssignments(program!._id),
    enabled: !!program?._id && canUseHub && activeTab === "assignments",
  });

  const discussionsQuery = useQuery({
    queryKey: [...LEARN_QUERY_KEYS.hub(slug), "discussions"],
    queryFn: () => fetchDiscussions(program!._id),
    enabled: !!program?._id && canUseHub && activeTab === "community",
  });

  useEffect(() => {
    if (!program || activeLesson) return;
    const first =
      findFirstPreviewLesson(program.curriculum) ||
      program.curriculum?.[0]?.lessons?.[0];
    if (first) setActiveLesson(first as Lesson);
  }, [program, activeLesson]);

  useEffect(() => {
    if (!program?._id || !isEnrolled) return;
    recordDailyStreak(program._id).catch(() => {});
  }, [program?._id, isEnrolled]);

  const enrollMutation = useMutation({
    mutationFn: () => enrollInCourse({ slug, paymentMethod: "free" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEARN_QUERY_KEYS.program(slug) });
      queryClient.invalidateQueries({ queryKey: LEARN_QUERY_KEYS.hub(slug) });
      queryClient.invalidateQueries({ queryKey: LEARN_QUERY_KEYS.dashboard });
    },
  });

  const completeMutation = useMutation({
    mutationFn: (lessonId: string) =>
      completeLesson({ slug, lessonId }),
    onSuccess: (updatedEnrollment) => {
      queryClient.setQueryData<CourseProgram | undefined>(
        LEARN_QUERY_KEYS.program(slug),
        (current) =>
          current
            ? { ...current, enrollment: updatedEnrollment }
            : current
      );
      queryClient.invalidateQueries({ queryKey: LEARN_QUERY_KEYS.program(slug) });
      queryClient.invalidateQueries({ queryKey: LEARN_QUERY_KEYS.dashboard });
    },
  });

  async function handleAskTutor(message: string) {
    if (!activeLesson) return;
    const res = await askLessonTutor({
      lessonId: activeLesson._id,
      message,
      courseSlug: slug,
    });
    return res.reply;
  }

  async function handleAskDoubt(title: string, body: string) {
    if (!program) return;
    await askDoubt({
      courseId: program._id,
      lessonId: activeLesson?._id,
      title,
      body,
    });
    doubtsQuery.refetch();
  }

  async function handleAiHint(title: string, body: string) {
    if (!program) throw new Error("Course not loaded");
    return aiDoubtHint({
      courseId: program._id,
      lessonId: activeLesson?._id,
      title,
      body,
    });
  }

  async function handlePostDiscussion(message: string) {
    if (!program) return;
    await postDiscussion({ courseId: program._id, message });
    discussionsQuery.refetch();
  }

  async function handleStartPractice() {
    if (!program) return null;
    return fetchPracticeQuiz(program._id);
  }

  return {
    program,
    hub: hubQuery.data,
    activeTab,
    setActiveTab,
    activeLesson,
    setActiveLesson,
    isEnrolled,
    isInstructor,
    canUseHub,
    isLoading: programQuery.isLoading,
    error: programQuery.error,
    refetch: programQuery.refetch,
    enrollMutation,
    completeMutation,
    handleAskTutor,
    handleAskDoubt,
    handleAiHint,
    handlePostDiscussion,
    handleStartPractice,
    doubts: doubtsQuery.data ?? hubQuery.data?.doubts ?? [],
    assignments: assignmentsQuery.data ?? hubQuery.data?.assignments ?? [],
    discussions: discussionsQuery.data ?? hubQuery.data?.discussions ?? [],
    liveClasses: hubQuery.data?.liveClasses ?? program?.liveClasses ?? [],
    gamification: hubQuery.data?.gamification,
    doubtsLoading: doubtsQuery.isLoading,
  };
}
