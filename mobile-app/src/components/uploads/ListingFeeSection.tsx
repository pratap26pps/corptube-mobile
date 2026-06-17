import { View, Text, Switch, ActivityIndicator } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { fetchListingQuote, type ListingContentType } from "@/services/uploads.service";

interface ListingFeeSectionProps {
  contentType: ListingContentType;
  price?: number;
  allowAds: boolean;
  onAllowAdsChange: (value: boolean) => void;
  showPriceInput?: boolean;
  priceValue?: string;
  onPriceChange?: (value: string) => void;
}

export function ListingFeeSection({
  contentType,
  price = 0,
  allowAds,
  onAllowAdsChange,
}: ListingFeeSectionProps) {
  const quoteQuery = useQuery({
    queryKey: ["listing-quote", contentType, price, allowAds],
    queryFn: () =>
      fetchListingQuote({
        contentType,
        price,
        allowAds,
      }),
  });

  const quote = quoteQuery.data;

  return (
    <View className="mt-2 pt-4 border-t border-slate-200 dark:border-slate-700">
      <Text className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">
        Monetization & Ads
      </Text>

      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-1 pr-3">
          <Text className="text-sm font-medium text-slate-900 dark:text-white">
            Allow advertisements
          </Text>
          <Text className="text-xs text-slate-500 mt-0.5">
            Requires CorpTube listing fee before publish
          </Text>
        </View>
        <Switch
          value={allowAds}
          onValueChange={onAllowAdsChange}
          trackColor={{ false: "#CBD5E1", true: "#575FFE" }}
          thumbColor="#fff"
        />
      </View>

      {quoteQuery.isLoading ? (
        <ActivityIndicator size="small" color="#0A66C2" className="my-2" />
      ) : quote ? (
        <View
          className={`rounded-xl p-3 ${
            quote.requiresPayment
              ? "bg-brand-50 dark:bg-brand-900/30 border border-brand-200 dark:border-brand-800"
              : "bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          }`}
        >
          {quote.requiresPayment ? (
            <>
              <Text className="text-sm font-semibold text-slate-900 dark:text-white">
                Listing fee: ₹{quote.feeRupees.toLocaleString("en-IN")}
              </Text>
              <Text className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Pay via Razorpay before publish. {quote.promotionBoost.toFixed(1)}× feed boost.
              </Text>
            </>
          ) : (
            <>
              <Text className="text-sm font-semibold text-slate-900 dark:text-white">
                Free upload
              </Text>
              <Text className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                No listing fee. Content goes live without ads or premium pricing.
              </Text>
            </>
          )}
        </View>
      ) : null}
    </View>
  );
}
