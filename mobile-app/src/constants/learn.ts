/** Auto-mark lesson complete when the student watches at least this fraction of the video. */
export const LESSON_VIDEO_COMPLETE_RATIO = 0.8;

export const LEARN_QUERY_KEYS = {
  skills: (q?: string, page?: number) => ["learn", "skills", q ?? "", page ?? 1] as const,
  skill: (id: string) => ["learn", "skill", id] as const,
  programs: (category?: string) => ["learn", "programs", category ?? "all"] as const,
  program: (slug: string) => ["learn", "program", slug] as const,
  hub: (slug: string) => ["learn", "hub", slug] as const,
  dashboard: ["learn", "dashboard"] as const,
  certificates: ["learn", "certificates"] as const,
};

export const HUB_TABS = [
  { id: "learn", label: "Learn", icon: "book" as const },
  { id: "live", label: "Live", icon: "videocam" as const },
  { id: "doubts", label: "Doubts", icon: "help-circle" as const },
  { id: "assignments", label: "Tasks", icon: "document-text" as const },
  { id: "practice", label: "Practice", icon: "bulb" as const },
  { id: "community", label: "Community", icon: "chatbubbles" as const },
  { id: "reviews", label: "Reviews", icon: "star" as const },
] as const;

export type HubTabId = (typeof HUB_TABS)[number]["id"];

/** Curriculum section shape used for preview lookup */
type PreviewSection = { lessons?: Array<{ _id: string; isFree?: boolean; locked?: boolean }> };

export function findFirstPreviewLesson(curriculum?: PreviewSection[] | null) {
  for (const section of curriculum ?? []) {
    for (const lesson of section.lessons ?? []) {
      if (!lesson.locked && lesson.isFree) return lesson;
    }
  }
  return null;
}

export function lessonHasVideo(lesson?: {
  hasVideo?: boolean;
  videoUrl?: string;
  type?: string;
}) {
  return Boolean(lesson?.hasVideo || lesson?.videoUrl || lesson?.type === "video");
}

export const SKILL_CATEGORIES = [
  { id: "ai-ml", label: "AI / ML" },
  { id: "dsa", label: "DSA" },
  { id: "web-dev", label: "Web Dev" },
  { id: "app-dev", label: "App Dev" },
  { id: "game-dev", label: "Game Dev" },
  { id: "video-editing", label: "Video Editing" },
  { id: "data-science", label: "Data Science & Analytics" },
  { id: "aptitude", label: "Aptitude" },
  { id: "devops", label: "DevOps" },
  { id: "programming", label: "Programming" },
  { id: "ui-ux", label: "UI/UX" },
  { id: "cloud", label: "Cloud" },
  { id: "business", label: "Business" },
  { id: "other", label: "Other" },
] as const;
