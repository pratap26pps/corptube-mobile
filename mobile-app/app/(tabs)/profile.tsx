import { useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Pressable,
  Linking,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/hooks/useAuth";
import { Avatar } from "@/components/feed/Avatar";
import { StatCard } from "@/components/profile/StatCard";
import { ActivityMiniChart } from "@/components/profile/ActivityMiniChart";
import { ProfileMenuItem } from "@/components/profile/ProfileMenuItem";
import { UserListModal } from "@/components/profile/UserListModal";
import { ProfilePhotoModal } from "@/components/profile/ProfilePhotoModal";
import { fetchUserById, fetchAllUsers } from "@/services/profile.service";
import { fetchActivitySummary } from "@/services/activity.service";
import { PROFILE_QUERY_KEYS } from "@/constants/profile";
import type { ProfileUser } from "@/types/profile";

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user: authUser, signOut } = useAuth();
  const userId = authUser?._id ?? authUser?.id;
  const [showSupporting, setShowSupporting] = useState(false);
  const [showSupporters, setShowSupporters] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  const profileQuery = useQuery({
    queryKey: PROFILE_QUERY_KEYS.user(userId ?? ""),
    queryFn: () => fetchUserById(userId!),
    enabled: !!userId,
  });

  const activityQuery = useQuery({
    queryKey: PROFILE_QUERY_KEYS.activity(userId ?? "", 7),
    queryFn: () => fetchActivitySummary(userId!, 7),
    enabled: !!userId,
  });

  const allUsersQuery = useQuery({
    queryKey: PROFILE_QUERY_KEYS.allUsers(),
    queryFn: () => fetchAllUsers({ limit: 100 }),
    enabled: showSupporting || showSupporters,
  });

  const profile = profileQuery.data ?? authUser;
  const coins = profile?.totalCoins ?? profile?.totalcoins ?? 0;

  const supportingUsers = useMemo(() => {
    const ids = new Set(profile?.supporting ?? []);
    return (allUsersQuery.data?.data ?? []).filter((u: ProfileUser) =>
      ids.has(u._id)
    );
  }, [profile?.supporting, allUsersQuery.data]);

  const supporterUsers = useMemo(() => {
    const ids = new Set(profile?.supporters ?? []);
    return (allUsersQuery.data?.data ?? []).filter((u: ProfileUser) =>
      ids.has(u._id)
    );
  }, [profile?.supporters, allUsersQuery.data]);

  if (!userId) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-brand-900">
        <ActivityIndicator color="#0A66C2" />
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-slate-50 dark:bg-brand-900"
      contentContainerStyle={{ paddingBottom: 24 + insets.bottom }}
      refreshControl={
        <RefreshControl
          refreshing={profileQuery.isRefetching}
          onRefresh={() => {
            profileQuery.refetch();
            activityQuery.refetch();
          }}
          tintColor="#0A66C2"
        />
      }
    >
      <View className="bg-brand-500" style={{ height: 112 + insets.top, paddingTop: insets.top }} />
      <View className="px-4 -mt-14">
        <View className="items-center">
          <Pressable
            onPress={() => setShowPhotoModal(true)}
            accessibilityLabel={`View ${profile?.fullName ?? "profile"} photo`}
          >
            <Avatar
              uri={profile?.profilePhoto}
              name={profile?.fullName}
              size={96}
            />
          </Pressable>
          <Text className="text-2xl font-bold text-slate-900 dark:text-white mt-3">
            {profile?.fullName}
          </Text>
          <Text className="text-slate-500">@{profile?.userId}</Text>
          {profile?.accountType ? (
            <View className="mt-2 px-3 py-1 bg-brand-50 dark:bg-brand-900/40 rounded-full">
              <Text className="text-xs font-semibold text-brand-600">
                {profile.accountType}
              </Text>
            </View>
          ) : null}
        </View>

        <View className="flex-row gap-3 mt-6">
          <StatCard
            value={profile?.supporting?.length ?? 0}
            label="Supporting"
            onPress={() => setShowSupporting(true)}
          />
          <StatCard
            value={profile?.supporters?.length ?? 0}
            label="Supporters"
            onPress={() => setShowSupporters(true)}
          />
          <StatCard
            value={coins}
            label="CorpCoins"
            onPress={() => router.push("/profile/coins")}
          />
        </View>

        <View className="mt-4">
          <ActivityMiniChart
            daily={activityQuery.data?.daily ?? []}
            todayLabel={activityQuery.data?.today?.formatted}
            streakDays={activityQuery.data?.streakDays}
            onPress={() => router.push("/profile/activity")}
          />
        </View>

        {profile?.portfolio ? (
          <Pressable
            onPress={() => Linking.openURL(profile.portfolio!)}
            className="mt-4 flex-row items-center justify-center py-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700"
          >
            <Ionicons name="link-outline" size={18} color="#0A66C2" />
            <Text className="text-brand-500 font-medium ml-2">Portfolio</Text>
          </Pressable>
        ) : null}

        <View className="mt-4">
          <ProfileMenuItem
            icon="cloud-upload-outline"
            label="Create & Uploads"
            subtitle="Videos, events, posts & monetization"
            onPress={() => router.push("/profile/uploads")}
          />
        </View>

        <View className="mt-6 mb-8">
          <Text className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
            Monetization
          </Text>
          <ProfileMenuItem
            icon="logo-bitcoin"
            label="CorpCoins Wallet"
            subtitle="Balance, redeem, history"
            onPress={() => router.push("/profile/coins")}
          />
          <ProfileMenuItem
            icon="trending-up-outline"
            label="Earnings"
            subtitle="Revenue dashboard"
            onPress={() => router.push("/profile/earnings")}
          />
          <ProfileMenuItem
            icon="card-outline"
            label="Bank Verification"
            onPress={() => router.push("/profile/bank")}
          />
          <ProfileMenuItem
            icon="cash-outline"
            label="Withdrawals"
            onPress={() => router.push("/profile/withdrawals")}
          />

          <Text className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3 mt-4">
            Account
          </Text>
          <ProfileMenuItem
            icon="settings-outline"
            label="Settings"
            subtitle="Profile, password, preferences"
            onPress={() => router.push("/profile/settings")}
          />
          <ProfileMenuItem
            icon="bookmark-outline"
            label="Saved"
            subtitle="Posts, skills, projects"
            onPress={() => router.push("/profile/saved")}
          />
          <ProfileMenuItem
            icon="school-outline"
            label="My Learning"
            subtitle="Courses & certificates"
            onPress={() => router.push("/(tabs)/learn")}
          />
          <ProfileMenuItem
            icon="ribbon-outline"
            label="Certificates"
            onPress={() => router.push("/learn/certificates")}
          />
          <ProfileMenuItem
            icon="notifications-outline"
            label="Notifications"
            onPress={() => router.push("/notifications")}
          />
          <ProfileMenuItem
            icon="log-out-outline"
            label="Sign Out"
            onPress={signOut}
            destructive
            showChevron={false}
          />
        </View>
      </View>

      <UserListModal
        visible={showSupporting}
        title="Supporting"
        users={supportingUsers}
        loading={allUsersQuery.isLoading}
        onClose={() => setShowSupporting(false)}
        onSelectUser={(u) => {
          setShowSupporting(false);
          router.push(`/network/user/${u._id}`);
        }}
      />
      <UserListModal
        visible={showSupporters}
        title="Supporters"
        users={supporterUsers}
        loading={allUsersQuery.isLoading}
        onClose={() => setShowSupporters(false)}
        onSelectUser={(u) => {
          setShowSupporters(false);
          router.push(`/network/user/${u._id}`);
        }}
      />
      <ProfilePhotoModal
        visible={showPhotoModal}
        uri={profile?.profilePhoto}
        name={profile?.fullName}
        onClose={() => setShowPhotoModal(false)}
      />
    </ScrollView>
  );
}
