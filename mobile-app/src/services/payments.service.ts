import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/constants";
import type { SkillBooking } from "@/types/payments";

export interface PaymentOrder {
  id: string;
  amount: number;
  currency: string;
}

export async function createPaymentOrder(amountPaise: number) {
  const { data } = await apiClient.post<{
    success: boolean;
    order: PaymentOrder;
    key_id: string;
    message?: string;
  }>(API_ENDPOINTS.payments.order, { amountPaise, currency: "INR" });
  if (!data.success || !data.order) {
    throw new Error(data.message ?? "Failed to create order");
  }
  return { order: data.order, keyId: data.key_id };
}

export async function confirmSkillPayment(payload: {
  skillId: string;
  skillName: string;
  skillHeading: string;
  skillPrice: number;
  amountPaise: number;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  userId?: string;
  userEmail?: string;
  useCoinDiscount?: boolean;
}) {
  const { data } = await apiClient.post<{
    success: boolean;
    booking?: SkillBooking;
    message?: string;
  }>(API_ENDPOINTS.payments.confirm, payload);
  if (!data.success || !data.booking) {
    throw new Error(data.message ?? "Payment verification failed");
  }
  return data.booking;
}

export async function confirmEventPayment(payload: {
  slug: string;
  tierId: string;
  amountPaise: number;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}) {
  const { data } = await apiClient.post<{
    success: boolean;
    data?: { ticket?: unknown; qrDataUrl?: string };
    message?: string;
  }>(API_ENDPOINTS.events.tickets, {
    action: "confirm-payment",
    ...payload,
  });
  if (!data.success) throw new Error(data.message ?? "Payment confirmation failed");
  return data.data;
}
