import { useCallback } from "react";
import {
  confirmListingPayment,
  createListingOrder,
  type ListingContentType,
} from "@/services/uploads.service";
import { useRazorpay } from "@/hooks/useRazorpay";
import type { AuthUser } from "@/types/api";

export function useListingPayment() {
  const { openCheckoutWithOrder } = useRazorpay();

  const payListingFee = useCallback(
    async (payload: {
      contentType: ListingContentType;
      price: number;
      allowAds: boolean;
      user?: AuthUser | null;
    }): Promise<string | null> => {
      const orderData = await createListingOrder({
        contentType: payload.contentType,
        price: payload.price,
        allowAds: payload.allowAds,
      });

      if (!orderData.requiresPayment || !orderData.order) {
        return null;
      }

      const payment = await openCheckoutWithOrder({
        order: orderData.order,
        keyId: orderData.key_id,
        name: "CorpTube",
        description: `Content listing — ${orderData.quote.listingTier.replace("_", " + ")}`,
        prefill: {
          name: payload.user?.fullName,
          email: payload.user?.email,
        },
      });

      const confirmed = await confirmListingPayment({
        contentType: payload.contentType,
        price: payload.price,
        allowAds: payload.allowAds,
        amountPaise: orderData.order.amount,
        ...payment,
      });

      return confirmed._id ?? confirmed.id ?? null;
    },
    [openCheckoutWithOrder]
  );

  return { payListingFee };
}
