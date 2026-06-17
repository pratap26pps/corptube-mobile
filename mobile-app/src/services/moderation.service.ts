import { apiClient } from "@/api/client";

export const REPORT_REASONS = [
  { id: "spam", label: "Spam" },
  { id: "nudity_sexual", label: "Nudity or sexual content" },
  { id: "violence", label: "Violence or dangerous acts" },
  { id: "hate_harassment", label: "Hate speech or harassment" },
  { id: "scam_fraud", label: "Scam or fraud" },
  { id: "copyright", label: "Copyright violation" },
  { id: "terrorism", label: "Terrorist content" },
  { id: "drugs_gambling", label: "Drugs or gambling" },
  { id: "fake_promotion", label: "Fake promotion" },
  { id: "other", label: "Other" },
] as const;

export type ReportReasonId = (typeof REPORT_REASONS)[number]["id"];

export async function reportContent(payload: {
  contentType: string;
  contentId: string;
  reason: ReportReasonId;
  details?: string;
}) {
  const { data } = await apiClient.post<{
    success: boolean;
    message?: string;
    autoHide?: boolean;
  }>("/api/moderation/report", payload);
  if (!data.success) throw new Error(data.message ?? "Report failed");
  return data;
}

export async function fetchTrustProfile() {
  const { data } = await apiClient.get<{
    success: boolean;
    data: { trustScore: number; tier: string };
  }>("/api/moderation/trust");
  if (!data.success) throw new Error("Failed to load trust profile");
  return data.data;
}
