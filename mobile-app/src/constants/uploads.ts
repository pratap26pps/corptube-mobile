export const UPLOAD_CATEGORIES = [
  "NEWS UPDATES",
  "MOTIVATION",
  "FINANCIAL",
  "SKILLS",
] as const;

export type UploadCategory = (typeof UPLOAD_CATEGORIES)[number];

export const UPLOAD_HUB_ITEMS = [
  {
    id: "video",
    route: "/profile/uploads/video",
    icon: "videocam-outline" as const,
    label: "Upload Video",
    description: "Share video content with your network",
    fields: ["Title", "Description", "Category", "Monetization", "Ad settings"],
  },
  {
    id: "event",
    route: "/profile/uploads/event",
    icon: "calendar-outline" as const,
    label: "Upload Event",
    description: "Create and promote professional events",
    fields: ["Title", "Description", "Date & venue", "Ticket price", "Sponsorship"],
  },
  {
    id: "post",
    route: "/profile/uploads/post",
    icon: "document-text-outline" as const,
    label: "Upload Post",
    description: "Share images and updates",
    fields: ["Title", "Description", "Category", "Pricing", "Ad eligibility"],
  },
] as const;

export const UPLOAD_MONETIZATION_TIPS = [
  {
    icon: "cash-outline" as const,
    title: "Premium listing fee",
    description:
      "Set a content price and pay a CorpTube listing fee via Razorpay before going live.",
  },
  {
    icon: "megaphone-outline" as const,
    title: "Ad-eligible listings",
    description:
      "Enable ads only after paying the CorpTube placement fee. Free uploads stay ad-free.",
  },
  {
    icon: "bar-chart-outline" as const,
    title: "Engagement metrics",
    description: "Views and likes are tracked automatically for monetization insights.",
  },
  {
    icon: "shield-checkmark-outline" as const,
    title: "Content moderation",
    description: "All uploads are reviewed to keep the platform safe for advertisers.",
  },
] as const;
