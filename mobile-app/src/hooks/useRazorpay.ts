import { useCallback } from "react";
import Constants from "expo-constants";
import { createPaymentOrder } from "@/services/payments.service";

export interface RazorpayCheckoutOptions {
  amountPaise: number;
  name?: string;
  description?: string;
  prefill?: { name?: string; email?: string; contact?: string };
}

export interface RazorpayResult {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

function isExpoGo(): boolean {
  return Constants.appOwnership === "expo";
}

function isPlaceholderKey(key: string): boolean {
  const normalized = key.trim().toLowerCase();
  return (
    !normalized ||
    normalized.includes("_xxx") ||
    normalized === "rzp_test_xxx" ||
    normalized === "rzp_live_xxx"
  );
}

/** Must match the key that created the Razorpay order (from backend). */
function resolveRazorpayKey(keyId?: string): string {
  const fromBackend = keyId?.trim();
  if (fromBackend && !isPlaceholderKey(fromBackend)) {
    return fromBackend;
  }

  const fromEnv = process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID?.trim();
  if (fromEnv && !isPlaceholderKey(fromEnv)) {
    return fromEnv;
  }

  throw new Error(
    "Razorpay is not configured. Ensure RAZORPAY_KEY_ID is set on the backend, or remove the placeholder EXPO_PUBLIC_RAZORPAY_KEY_ID from mobile .env."
  );
}

function normalizeRazorpayError(err: unknown): Error {
  if (err instanceof Error && err.message === "Payment cancelled") {
    return err;
  }

  if (err && typeof err === "object") {
    const e = err as {
      code?: number;
      description?: string;
      message?: string;
      error?: { description?: string };
    };
    const desc =
      e.description ||
      e.error?.description ||
      e.message ||
      "Payment failed. Please try again.";

    if (e.code === 0 || desc.toLowerCase().includes("cancel")) {
      return new Error("Payment cancelled");
    }

    if (
      desc.toLowerCase().includes("something went wrong") ||
      desc.toLowerCase().includes("invalid key")
    ) {
      return new Error(
        "Payment gateway error. The Razorpay key may not match your server — contact support or try again later."
      );
    }

    return new Error(desc);
  }

  return new Error("Payment failed. Please try again.");
}

export function useRazorpay() {
  const openCheckout = useCallback(
    async (options: RazorpayCheckoutOptions): Promise<RazorpayResult> => {
      const { order, keyId } = await createPaymentOrder(options.amountPaise);
      return openRazorpayCheckout({
        order,
        keyId,
        name: options.name,
        description: options.description,
        prefill: options.prefill,
      });
    },
    []
  );

  const openCheckoutWithOrder = useCallback(
    async (payload: {
      order: { id: string; amount: number; currency?: string };
      keyId?: string;
      name?: string;
      description?: string;
      prefill?: RazorpayCheckoutOptions["prefill"];
    }): Promise<RazorpayResult> => {
      return openRazorpayCheckout(payload);
    },
    []
  );

  return { openCheckout, openCheckoutWithOrder };
}

async function openRazorpayCheckout(payload: {
  order: { id: string; amount: number; currency?: string };
  keyId?: string;
  name?: string;
  description?: string;
  prefill?: RazorpayCheckoutOptions["prefill"];
}): Promise<RazorpayResult> {
  if (isExpoGo()) {
    throw new Error(
      "Razorpay requires a development build (expo run:ios / run:android). It does not work in Expo Go."
    );
  }

  if (!payload.order?.id) {
    throw new Error("Invalid payment order. Please try again.");
  }

  const key = resolveRazorpayKey(payload.keyId);
  const amount = Math.round(Number(payload.order.amount));

  if (!Number.isFinite(amount) || amount < 100) {
    throw new Error("Invalid payment amount.");
  }

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const RazorpayCheckout = require("react-native-razorpay").default;

  try {
    const result = await RazorpayCheckout.open({
      key,
      amount,
      currency: payload.order.currency || "INR",
      name: payload.name ?? "CorpTube",
      description: payload.description ?? "Payment",
      order_id: payload.order.id,
      prefill: payload.prefill,
      theme: { color: "#0A66C2" },
    });

    return {
      razorpay_order_id: result.razorpay_order_id,
      razorpay_payment_id: result.razorpay_payment_id,
      razorpay_signature: result.razorpay_signature,
    };
  } catch (err) {
    throw normalizeRazorpayError(err);
  }
}
