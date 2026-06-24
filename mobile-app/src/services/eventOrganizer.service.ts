import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/constants";

export type EventOrganizerApplicationStatus =
  | "none"
  | "pending"
  | "approved"
  | "rejected";

export type EventOrganizerType =
  | "meeting"
  | "seminar"
  | "workshop"
  | "event"
  | "pitch_point"
  | "other";

export const EVENT_ORGANIZER_TYPES: { value: EventOrganizerType; label: string }[] = [
  { value: "meeting", label: "Meeting" },
  { value: "seminar", label: "Seminar" },
  { value: "workshop", label: "Workshop" },
  { value: "event", label: "Event" },
  { value: "pitch_point", label: "Pitch Point" },
  { value: "other", label: "Other" },
];

export interface EventOrganizerDocument {
  url: string;
  label?: string;
}

export interface EventOrganizerApplication {
  _id: string;
  status: EventOrganizerApplicationStatus;
  eventType?: EventOrganizerType;
  title?: string;
  description?: string;
  expectedAudience?: string;
  proposedVenue?: string;
  proposedDate?: string;
  eventStartAt?: string;
  registrationDeadline?: string;
  thumbnailUrl?: string;
  ticketPrice?: number;
  seatCapacity?: number;
  rejectionReason?: string;
  submittedAt?: string;
  supportingDocuments?: EventOrganizerDocument[];
}

export interface EventOrganizerAccessStatus {
  status: EventOrganizerApplicationStatus;
  canUploadEvents: boolean;
  canSubmitNew: boolean;
  applications: EventOrganizerApplication[];
  application?: EventOrganizerApplication | null;
  pendingApplication?: EventOrganizerApplication | null;
  isGrandfathered?: boolean;
}

export interface EventOrganizerApplicationPayload {
  eventType: EventOrganizerType;
  title: string;
  description: string;
  expectedAudience?: string;
  proposedVenue?: string;
  eventStartAt?: string;
  registrationDeadline?: string;
  thumbnailUrl: string;
  ticketPrice: number;
  seatCapacity?: number;
  supportingDocuments?: EventOrganizerDocument[];
  applicationId?: string;
}

export async function fetchEventOrganizerAccessStatus(): Promise<EventOrganizerAccessStatus> {
  const { data } = await apiClient.get<{
    success: boolean;
    data: EventOrganizerAccessStatus;
  }>(API_ENDPOINTS.events.organizer);
  if (!data.success) throw new Error("Failed to load event organizer status");
  return data.data;
}

export async function submitEventOrganizerApplication(
  payload: EventOrganizerApplicationPayload
) {
  const { data } = await apiClient.post<{
    success: boolean;
    message?: string;
    data: EventOrganizerAccessStatus;
  }>(API_ENDPOINTS.events.organizer, payload);
  if (!data.success) throw new Error(data.message ?? "Failed to submit proposal");
  return data;
}

export async function resubmitEventOrganizerApplication(
  payload: EventOrganizerApplicationPayload
) {
  const { data } = await apiClient.put<{
    success: boolean;
    message?: string;
    data: EventOrganizerAccessStatus;
  }>(API_ENDPOINTS.events.organizer, payload);
  if (!data.success) throw new Error(data.message ?? "Failed to resubmit proposal");
  return data;
}

export function eventTypeLabel(value?: string) {
  return EVENT_ORGANIZER_TYPES.find((t) => t.value === value)?.label || value || "Event";
}
