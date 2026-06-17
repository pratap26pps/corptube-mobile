import { View, Text, FlatList, ActivityIndicator, Pressable } from "react-native";
import { Stack, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { fetchMyCertificates } from "@/services/lms.service";
import { LEARN_QUERY_KEYS } from "@/constants/learn";
import { AlertBanner } from "@/components/ui/AlertBanner";

interface Certificate {
  _id: string;
  hash?: string;
  verifyCode?: string;
  issuedAt?: string;
  courseId?: {
    title?: string;
    slug?: string;
    thumbnail?: string;
  };
}

export default function CertificatesScreen() {
  const router = useRouter();

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: LEARN_QUERY_KEYS.certificates,
    queryFn: fetchMyCertificates,
  });

  const certificates = (data ?? []) as Certificate[];

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "My Certificates",
          headerBackTitle: "Back",
        }}
      />
      <View className="flex-1 bg-slate-50 dark:bg-brand-900">
        {isLoading ? (
          <ActivityIndicator className="mt-12" color="#0A66C2" />
        ) : error ? (
          <View className="px-4 mt-8">
            <AlertBanner message="Failed to load certificates." />
            <Pressable onPress={() => refetch()} className="mt-4 items-center">
              <Text className="text-brand-500 font-medium">Retry</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={certificates}
            keyExtractor={(item) => item._id}
            refreshing={isRefetching}
            onRefresh={() => refetch()}
            contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
            ListEmptyComponent={
              <View className="items-center py-16 px-6">
                <Ionicons name="ribbon-outline" size={48} color="#94A3B8" />
                <Text className="text-slate-500 text-center mt-4">
                  Complete a course to earn your first certificate.
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  const slug = item.courseId?.slug;
                  if (slug) router.push(`/learn/course/${slug}`);
                }}
                className="bg-white dark:bg-slate-800 rounded-2xl p-4 mb-3 border border-slate-100 dark:border-slate-700 flex-row items-center active:opacity-90"
              >
                <View className="w-12 h-12 rounded-full bg-brand-50 items-center justify-center">
                  <Ionicons name="ribbon" size={24} color="#0A66C2" />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="font-semibold text-slate-900 dark:text-white">
                    {item.courseId?.title ?? "Course Certificate"}
                  </Text>
                  {item.issuedAt ? (
                    <Text className="text-xs text-slate-400 mt-1">
                      Issued {new Date(item.issuedAt).toLocaleDateString()}
                    </Text>
                  ) : null}
                  {(item.hash || item.verifyCode) ? (
                    <Text className="text-xs text-brand-500 mt-1 font-mono">
                      {item.hash ?? item.verifyCode}
                    </Text>
                  ) : null}
                </View>
                <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
              </Pressable>
            )}
          />
        )}
      </View>
    </>
  );
}
