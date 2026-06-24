import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/constants";

export type InstructorApplicationStatus =
  | "none"
  | "pending"
  | "approved"
  | "rejected";

export interface InstructorDocument {
  url: string;
  label?: string;
}

export interface InstructorApplication {
  _id: string;
  status: InstructorApplicationStatus;
  tenthPercent?: number;
  twelfthPercent?: number;
  graduationPercent?: number;
  graduationDegree?: string;
  graduationCollege?: string;
  rejectionReason?: string;
  submittedAt?: string;
}

export interface InstructorAccessStatus {
  status: InstructorApplicationStatus;
  canAccessStudio: boolean;
  canCreateProgram: boolean;
  application?: InstructorApplication | null;
  isGrandfathered?: boolean;
}

export interface InstructorApplicationPayload {
  tenthPercent: number;
  twelfthPercent: number;
  graduationPercent: number;
  graduationDegree: string;
  graduationCollege: string;
  tenthDocument: InstructorDocument;
  twelfthDocument: InstructorDocument;
  graduationDocument: InstructorDocument;
  resume: InstructorDocument;
}

export async function fetchInstructorAccessStatus(): Promise<InstructorAccessStatus> {
  const { data } = await apiClient.get<{
    success: boolean;
    data: InstructorAccessStatus;
  }>(API_ENDPOINTS.learning.instructor);
  if (!data.success) throw new Error("Failed to load instructor status");
  return data.data;
}

export async function submitInstructorApplication(
  payload: InstructorApplicationPayload
) {
  const { data } = await apiClient.post<{
    success: boolean;
    message?: string;
    data: InstructorAccessStatus;
  }>(API_ENDPOINTS.learning.instructor, payload);
  if (!data.success) throw new Error(data.message ?? "Failed to submit application");
  return data;
}

export async function fetchInstructorStudio() {
  const { data } = await apiClient.get<{ success: boolean; data: unknown }>(
    API_ENDPOINTS.learning.studio
  );
  if (!data.success) throw new Error("Studio unavailable");
  return data.data as {
    programs?: Array<{ _id: string; title: string; slug: string; enrollments?: number }>;
    stats?: Record<string, number>;
    instructor?: { fullName?: string; instructorBadge?: string };
  };
}

export async function createProgram(payload: Record<string, unknown>) {
  const { data } = await apiClient.post<{ success: boolean; data: unknown; message?: string }>(
    API_ENDPOINTS.learning.programs,
    payload
  );
  if (!data.success) throw new Error(data.message ?? "Failed to create program");
  return data.data;
}
