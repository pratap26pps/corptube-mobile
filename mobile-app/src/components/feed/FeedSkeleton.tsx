import { View } from "react-native";
import { Skeleton } from "@/components/ui/Skeleton";

export function FeedCardSkeleton() {
  return (
    <View className="bg-white dark:bg-slate-800 mx-4 mb-4 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-700">
      <View className="flex-row items-center p-4">
        <Skeleton width={40} height={40} borderRadius={20} />
        <View className="ml-3 flex-1">
          <Skeleton width="50%" height={14} />
          <Skeleton width="30%" height={12} className="mt-2" />
        </View>
      </View>
      <Skeleton height={220} borderRadius={0} />
      <View className="p-4">
        <Skeleton width="80%" height={14} className="mb-2" />
        <Skeleton width="40%" height={12} />
      </View>
    </View>
  );
}

export function FeedListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <View className="pt-2">
      {Array.from({ length: count }).map((_, i) => (
        <FeedCardSkeleton key={i} />
      ))}
    </View>
  );
}
