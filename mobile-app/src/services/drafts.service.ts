import { apiClient } from "@/api/client";

export async function fetchFormDraft(formKey: string) {
  const { data } = await apiClient.get<{
    success: boolean;
    data: { formKey: string; data: Record<string, unknown>; step: number } | null;
  }>("/api/drafts", { params: { key: formKey } });
  if (!data.success) throw new Error("Failed to load draft");
  return data.data;
}

export async function saveFormDraft(
  formKey: string,
  payload: Record<string, unknown>,
  step = 0
) {
  const { data } = await apiClient.put("/api/drafts", {
    formKey,
    data: payload,
    step,
  });
  if (!data.success) throw new Error("Failed to save draft");
  return data.data;
}

export async function deleteFormDraft(formKey: string) {
  const { data } = await apiClient.delete("/api/drafts", { params: { key: formKey } });
  if (!data.success) throw new Error("Failed to delete draft");
}
