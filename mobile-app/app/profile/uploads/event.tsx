import {
  ScrollView,
  View,
  Text,
  Pressable,
  Image,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/ui/Button";
import {
  eventTypeLabel,
  fetchEventOrganizerAccessStatus,
  type EventOrganizerApplication,
} from "@/services/eventOrganizer.service";

function StatusPill({ status }: { status: string }) {
  const colors =
    status === "approved"
      ? "bg-emerald-100 text-emerald-700"
      : status === "rejected"
        ? "bg-red-100 text-red-700"
        : "bg-brand-50 text-brand-600";

  return (
    <View className={`px-2.5 py-1 rounded-full ${colors}`}>
      <Text className="text-xs font-semibold capitalize">{status}</Text>
    </View>
  );
}

function ProposalCard({
  app,
  onEditResubmit,
}: {
  app: EventOrganizerApplication;
  onEditResubmit: (app: EventOrganizerApplication) => void;
}) {
  const dateLabel = app.eventStartAt || app.proposedDate;

  return (
    <View
      className={`mb-4 rounded-2xl border overflow-hidden bg-white dark:bg-slate-800 ${
        app.status === "rejected"
          ? "border-red-200 dark:border-red-900"
          : "border-slate-200 dark:border-slate-700"
      }`}
    >
      {app.thumbnailUrl ? (
        <Image source={{ uri: app.thumbnailUrl }} className="w-full h-36" resizeMode="cover" />
      ) : null}
      <View className="p-4">
        <View className="flex-row items-start justify-between gap-2 mb-2">
          <View className="flex-1">
            <Text className="font-semibold text-slate-900 dark:text-white">{app.title}</Text>
            <Text className="text-sm text-slate-500">{eventTypeLabel(app.eventType)}</Text>
          </View>
          <StatusPill status={app.status} />
        </View>

        <Text className="text-sm text-slate-500 mb-2">
          {app.ticketPrice && app.ticketPrice > 0 ? `₹${app.ticketPrice}` : "Free"} ·{" "}
          {app.seatCapacity || 100} seats
        </Text>

        {dateLabel ? (
          <Text className="text-xs text-slate-400 mb-1">
            Event: {new Date(dateLabel).toLocaleString()}
          </Text>
        ) : null}
        {app.proposedVenue ? (
          <Text className="text-xs text-slate-400 mb-2">{app.proposedVenue}</Text>
        ) : null}

        {app.status === "pending" ? (
          <Text className="text-sm text-brand-500">Waiting for admin approval</Text>
        ) : null}

        {app.status === "approved" ? (
          <Text className="text-sm text-emerald-600">Your event is live for everyone.</Text>
        ) : null}

        {app.status === "rejected" ? (
          <View className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
            {app.rejectionReason ? (
              <Text className="text-sm text-red-500 mb-3">{app.rejectionReason}</Text>
            ) : (
              <Text className="text-sm text-red-500 mb-3">This proposal was rejected.</Text>
            )}
            <Pressable
              onPress={() => onEditResubmit(app)}
              className="flex-row items-center justify-center gap-2 py-2.5 rounded-xl bg-brand-500"
            >
              <Ionicons name="create-outline" size={16} color="#fff" />
              <Text className="text-white font-semibold text-sm">Edit & resubmit</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}

export default function UploadEventScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const statusQuery = useQuery({
    queryKey: ["eventOrganizer", "status"],
    queryFn: fetchEventOrganizerAccessStatus,
  });

  if (statusQuery.isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-brand-900">
        <ActivityIndicator size="large" color="#0A66C2" />
      </View>
    );
  }

  const access = statusQuery.data;
  const applications = access?.applications || [];

  return (
    <ScrollView
      className="flex-1 bg-slate-50 dark:bg-brand-900"
      contentContainerStyle={{ padding: 16, paddingBottom: 24 + insets.bottom }}
    >
      <Text className="text-2xl font-bold text-slate-900 dark:text-white">Event proposals</Text>
      <Text className="text-slate-500 mt-2 mb-6 leading-5">
        Submit thumbnail and ticket price. Admin approval publishes your event live.
      </Text>

      <Button
        title="New proposal"
        onPress={() => router.push("/profile/uploads/event-organizer-apply")}
        className="mb-6"
      />

      {access?.pendingApplication ? (
        <Text className="text-xs text-slate-400 mb-6 -mt-4 leading-5">
          You have proposal(s) under review. You can still submit more events.
        </Text>
      ) : null}

      <Text className="text-lg font-semibold text-slate-900 dark:text-white mb-3">History</Text>

      {applications.length === 0 ? (
        <View className="p-8 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <Text className="text-center text-slate-500">No event proposals yet.</Text>
        </View>
      ) : (
        applications.map((app) => (
          <ProposalCard
            key={app._id}
            app={app}
            onEditResubmit={(proposal) =>
              router.push({
                pathname: "/profile/uploads/event-organizer-apply",
                params: { applicationId: proposal._id },
              })
            }
          />
        ))
      )}
    </ScrollView>
  );
}
