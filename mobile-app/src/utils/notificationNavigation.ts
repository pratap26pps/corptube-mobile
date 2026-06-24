/**
 * Maps web notification links to Expo Router paths.
 */
export function mapNotificationLinkToRoute(link?: string): string | null {
  if (!link) return "/(tabs)/home";

  const path = link.split("?")[0];

  const interact = path.match(/^\/interact\/([^/]+)/);
  if (interact) return `/chat/${interact[1]}`;

  const post = path.match(/^\/posts\/([^/]+)/);
  if (post) return `/post/${post[1]}`;

  const dashboard = path.match(/^\/dashboard\/([^/]+)/);
  if (dashboard) return `/network/user/${dashboard[1]}`;

  const skill = path.match(/^\/Skills\/([^/]+)/i);
  if (skill) return `/learn/skill/${skill[1]}`;

  const course = path.match(/^\/courses\/([^/]+)\/learn/);
  if (course) {
    const tab = link.includes("tab=live") ? "?tab=live" : "";
    return `/learn/course/${course[1]}${tab}`;
  }

  const courseSlug = path.match(/^\/courses\/([^/]+)/);
  if (courseSlug) return `/learn/course/${courseSlug[1]}`;

  const event = path.match(/^\/events\/([^/]+)/);
  if (event && event[1] !== "checkin" && event[1] !== "scan") {
    return `/events/${event[1]}`;
  }

  if (path.includes("savedobject")) return "/profile/saved";
  if (path.includes("Settings") || path.includes("settings")) {
    return "/profile/settings";
  }
  if (path.includes("uploadEvents") || path.includes("events")) {
    return "/(tabs)/events";
  }
  if (path.includes("projects")) return "/(tabs)/home";
  if (path.includes("skillLists") || path.includes("Skills")) {
    return "/(tabs)/learn";
  }
  if (path.includes("searchHere") || path.includes("interact/list")) {
    return "/(tabs)/network";
  }

  return "/(tabs)/home";
}

export function groupNotificationsByDate<T extends { createdAt: string }>(
  items: T[]
): { title: string; data: T[] }[] {
  const groups = new Map<string, T[]>();

  for (const item of items) {
    const d = new Date(item.createdAt);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    let key: string;
    if (d.toDateString() === today.toDateString()) {
      key = "Today";
    } else if (d.toDateString() === yesterday.toDateString()) {
      key = "Yesterday";
    } else {
      key = d.toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
        year: d.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
      });
    }

    const list = groups.get(key) ?? [];
    list.push(item);
    groups.set(key, list);
  }

  return Array.from(groups.entries()).map(([title, data]) => ({ title, data }));
}
