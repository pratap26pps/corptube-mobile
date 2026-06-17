import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/constants";
import type { PaymentOrder } from "@/services/payments.service";
import {
  ModerationBlockedError,
  type ModerationFeedback,
} from "@/types/moderation";

export type ListingContentType = "post" | "video";

export interface ListingQuote {
  contentType: string;
  listingTier: string;
  contentPrice: number;
  allowAds: boolean;
  feePaise: number;
  feeRupees: number;
  promotionBoost: number;
  requiresPayment: boolean;
  rules?: string[];
}

type ApiModerationBlock = {
  success: false;
  message?: string;
  moderation?: ModerationFeedback;
};

function throwFromApiError(err: unknown, fallback: string): never {
  const axiosErr = err as {
    response?: { data?: ApiModerationBlock };
    message?: string;
  };
  const data = axiosErr.response?.data;
  if (data?.moderation) {
    throw new ModerationBlockedError(
      data.message ?? fallback,
      data.moderation
    );
  }
  throw new Error(data?.message ?? axiosErr.message ?? fallback);
}

async function publishWithModerationCheck(
  url: string,
  payload: Record<string, unknown>,
  fallback: string
) {
  try {
    const { data } = await apiClient.post<{ success: boolean; message?: string }>(
      url,
      payload
    );
    if (!data.success) throw new Error(data.message ?? fallback);
    return data;
  } catch (err) {
    throwFromApiError(err, fallback);
  }
}

export async function fetchListingQuote(payload: {
  contentType: ListingContentType;
  price: number;
  allowAds: boolean;
}): Promise<ListingQuote> {
  const { data } = await apiClient.post<{ success: boolean; data: ListingQuote; message?: string }>(
    API_ENDPOINTS.feed.listingPayment,
    { action: "quote", ...payload }
  );
  if (!data.success || !data.data) {
    throw new Error(data.message ?? "Failed to calculate listing fee");
  }
  return data.data;
}

export async function createListingOrder(payload: {
  contentType: ListingContentType;
  price: number;
  allowAds: boolean;
}) {
  const { data } = await apiClient.post<{
    success: boolean;
    data: {
      requiresPayment: boolean;
      quote: ListingQuote;
      order?: PaymentOrder;
      key_id?: string;
    };
    message?: string;
  }>(API_ENDPOINTS.feed.listingPayment, { action: "order", ...payload });
  if (!data.success || !data.data) {
    throw new Error(data.message ?? "Failed to create listing payment");
  }
  return data.data;
}

export async function confirmListingPayment(payload: {
  contentType: ListingContentType;
  price: number;
  allowAds: boolean;
  amountPaise: number;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}) {
  const { data } = await apiClient.post<{
    success: boolean;
    data: { _id?: string; id?: string };
    message?: string;
  }>(API_ENDPOINTS.feed.listingPayment, { action: "confirm", ...payload });
  if (!data.success || !data.data) {
    throw new Error(data.message ?? "Listing payment verification failed");
  }
  return data.data;
}

export async function publishVideo(payload: Record<string, unknown>) {
  return publishWithModerationCheck(
    API_ENDPOINTS.feed.uploadVideo,
    payload,
    "Failed to publish video"
  );
}

export async function publishPost(payload: Record<string, unknown>) {
  return publishWithModerationCheck(
    API_ENDPOINTS.feed.uploadPost,
    payload,
    "Failed to publish post"
  );
}

export async function publishEvent(payload: Record<string, unknown>) {
  return publishWithModerationCheck(
    API_ENDPOINTS.feed.uploadEvent,
    payload,
    "Failed to publish event"
  );
}
