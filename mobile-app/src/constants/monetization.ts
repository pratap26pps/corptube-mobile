export const MONETIZATION_QUERY_KEYS = {
  status: ["monetization", "status"] as const,
  earnings: ["monetization", "earnings"] as const,
  bank: ["monetization", "bank"] as const,
  withdrawals: ["monetization", "withdrawals"] as const,
  corpCoins: ["monetization", "corp-coins"] as const,
  platformSettings: ["platform", "settings"] as const,
};

export const SOURCE_LABELS: Record<string, string> = {
  course: "Courses",
  event: "Events",
  advertisement: "Advertisements",
  premium_content: "Premium content",
  sponsorship: "Sponsorships",
  affiliate: "Affiliate",
  corp_coins: "CorpCoins",
  other: "Other",
};

export const WITHDRAWAL_STATUS_COLORS: Record<string, string> = {
  pending: "#D97706",
  approved: "#2563EB",
  processing: "#4F46E5",
  paid: "#16A34A",
  rejected: "#DC2626",
};
