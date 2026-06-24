import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Pressable,
  Linking,
  RefreshControl,
} from "react-native";
import { useLocalSearchParams, Stack, useRouter } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/hooks/useAuth";
import { useAppDispatch } from "@/store";
import { fetchCurrentUser } from "@/store/slices/authSlice";
import { Avatar } from "@/components/feed/Avatar";
import { StatCard } from "@/components/profile/StatCard";
import { Button } from "@/components/ui/Button";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { ProfilePhotoModal } from "@/components/profile/ProfilePhotoModal";
import { fetchUserById, toggleSupport } from "@/services/profile.service";
import { PROFILE_QUERY_KEYS } from "@/constants/profile";

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user: authUser } = useAuth();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const [supportError, setSupportError] = useState<string | null>(null);
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  const profileQuery = useQuery({
    queryKey: PROFILE_QUERY_KEYS.user(id ?? ""),
    queryFn: () => fetchUserById(id!),
    enabled: !!id,
  });

  const profile = profileQuery.data;
  const myId = authUser?._id ?? authUser?.id;
  const isOwner = myId === profile?._id;
  const isSupporting = (authUser?.supporting ?? []).some(
    (uid) => String(uid) === String(profile?._id)
  );

  const supportMutation = useMutation({
    mutationFn: () => toggleSupport(myId!, profile!._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEYS.user(id!) });
      if (myId) {
        queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEYS.user(myId) });
      }
      dispatch(fetchCurrentUser());
      setSupportError(null);
    },
    onError: (err) => {
      setSupportError(err instanceof Error ? err.message : "Support failed");
    },
  });

  if (profileQuery.isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-brand-900">
        <ActivityIndicator size="large" color="#0A66C2" />
      </View>
    );
  }

  if (profileQuery.error || !profile) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-brand-900 px-6">
        <AlertBanner message="User not found" />
        <Pressable onPress={() => router.back()} className="mt-4">
          <Text className="text-brand-500 font-medium">Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{ title: profile.fullName, headerShown: true, headerBackTitle: "Back" }}
      />
      <ScrollView
        className="flex-1 bg-slate-50 dark:bg-brand-900"
        refreshControl={
          <RefreshControl
            refreshing={profileQuery.isRefetching}
            onRefresh={() => profileQuery.refetch()}
            tintColor="#0A66C2"
          />
        }
      >
        <View className="bg-brand-500 h-24" />
        <View className="px-4 -mt-12 items-center pb-8">
          <Pressable
            onPress={() => setShowPhotoModal(true)}
            accessibilityLabel={`View ${profile.fullName} photo`}
          >
            <Avatar uri={profile.profilePhoto} name={profile.fullName} size={88} />
          </Pressable>
          <Text className="text-2xl font-bold text-slate-900 dark:text-white mt-3">
            {profile.fullName}
          </Text>
          <Text className="text-slate-500">@{profile.userId}</Text>
          {profile.accountType ? (
            <View className="mt-2 px-3 py-1 bg-brand-50 rounded-full">
              <Text className="text-xs font-semibold text-brand-600">
                {profile.accountType}
              </Text>
            </View>
          ) : null}

          <View className="flex-row gap-3 mt-6 w-full">
            <StatCard value={profile.supporting?.length ?? 0} label="Supporting" />
            <StatCard value={profile.supporters?.length ?? 0} label="Supporters" />
          </View>

          {!isOwner ? (
            <View className="w-full mt-6 gap-3">
              <Button
                title={isSupporting ? "Supporting" : "Support"}
                onPress={() => supportMutation.mutate()}
                loading={supportMutation.isPending}
                variant={isSupporting ? "secondary" : "primary"}
              />
              <Button
                title="Message"
                variant="secondary"
                onPress={() => router.push(`/chat/${profile._id}`)}
              />
              {supportError ? <AlertBanner message={supportError} /> : null}
            </View>
          ) : null}

          {profile.portfolio ? (
            <Pressable
              onPress={() => Linking.openURL(profile.portfolio!)}
              className="mt-4 flex-row items-center"
            >
              <Ionicons name="link-outline" size={18} color="#0A66C2" />
              <Text className="text-brand-500 font-medium ml-2">Portfolio</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
      <ProfilePhotoModal
        visible={showPhotoModal}
        uri={profile.profilePhoto}
        name={profile.fullName}
        onClose={() => setShowPhotoModal(false)}
      />
    </>
  );
}
