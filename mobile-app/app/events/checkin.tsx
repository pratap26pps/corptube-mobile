import { useCallback, useRef, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Pressable,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import QRCode from "react-native-qrcode-svg";
import { fetchMyTickets } from "@/services/events.service";
import { EVENTS_QUERY_KEYS } from "@/constants/events";
import { useAuth } from "@/hooks/useAuth";
import { ETicketCard } from "@/components/events/ETicketCard";
import { DetailScreenHeader } from "@/components/navigation/DetailScreenHeader";
import { shareTicketImage, waitForNextFrame } from "@/utils/downloadTicket";
import type { CorpEvent, EventTicket } from "@/types/events";

function getEventFromTicket(ticket: EventTicket): CorpEvent | null {
  const ev = ticket.eventId;
  if (ev && typeof ev === "object" && "title" in ev) {
    return ev as CorpEvent;
  }
  return null;
}

function getEventTitle(ticket: EventTicket) {
  return getEventFromTicket(ticket)?.title ?? "Event Ticket";
}

function getEventDate(ticket: EventTicket) {
  const startAt = getEventFromTicket(ticket)?.startAt;
  if (!startAt) return "";
  return new Date(startAt).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function EventCheckinScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const captureRef = useRef<View>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [capturePayload, setCapturePayload] = useState<{
    ticket: EventTicket;
    event: CorpEvent;
  } | null>(null);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: EVENTS_QUERY_KEYS.tickets,
    queryFn: fetchMyTickets,
  });

  const tickets = data ?? [];

  const handleDownload = useCallback(async (ticket: EventTicket) => {
    const event = getEventFromTicket(ticket);
    if (!event) {
      Alert.alert("Download failed", "Event details are missing for this ticket.");
      return;
    }

    try {
      setDownloadingId(ticket._id);
      setCapturePayload({ ticket, event });
      await waitForNextFrame(180);
      await shareTicketImage(captureRef, ticket.qrCode);
    } catch {
      Alert.alert(
        "Download failed",
        "Could not prepare your ticket image. Please try again."
      );
    } finally {
      setCapturePayload(null);
      setDownloadingId(null);
    }
  }, []);

  return (
    <View className="flex-1 bg-slate-50 dark:bg-brand-900">
      <DetailScreenHeader floating={false} />

      <Text className="text-2xl font-bold text-slate-900 dark:text-white px-4 pb-2">
        My Tickets
      </Text>
      <Text className="text-slate-500 text-sm px-4 mb-4">
        Show your QR code at the venue for check-in
      </Text>

      {isLoading ? (
        <ActivityIndicator className="mt-12" color="#0A66C2" />
      ) : (
        <FlatList
          data={tickets}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => refetch()}
              tintColor="#0A66C2"
            />
          }
          ListEmptyComponent={
            <View className="items-center py-16">
              <Ionicons name="ticket-outline" size={48} color="#94A3B8" />
              <Text className="text-slate-400 text-center mt-4 px-6">
                No tickets yet. Browse events from the Events tab or tap an event
                post on Home.
              </Text>
              <Pressable
                onPress={() => router.push("/(tabs)/events")}
                className="mt-6 px-5 py-3 bg-brand-500 rounded-xl active:opacity-90"
              >
                <Text className="text-white font-semibold">Browse Events</Text>
              </Pressable>
            </View>
          }
          renderItem={({ item }) => {
            const isDownloading = downloadingId === item._id;
            const event = getEventFromTicket(item);

            return (
              <View className="bg-white dark:bg-slate-800 rounded-2xl p-4 mb-4 border border-slate-100 dark:border-slate-700">
                <View className="flex-row items-start justify-between gap-3">
                  <View className="flex-1">
                    <Text className="font-bold text-slate-900 dark:text-white">
                      {getEventTitle(item)}
                    </Text>
                    {getEventDate(item) ? (
                      <Text className="text-sm text-slate-500 mt-1">
                        {getEventDate(item)}
                      </Text>
                    ) : null}
                  </View>

                  <Pressable
                    onPress={() => handleDownload(item)}
                    disabled={isDownloading}
                    className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/40 items-center justify-center active:opacity-80"
                    accessibilityLabel="Share ticket"
                  >
                    {isDownloading ? (
                      <ActivityIndicator size="small" color="#0A66C2" />
                    ) : (
                      <Ionicons name="share-outline" size={20} color="#0A66C2" />
                    )}
                  </Pressable>
                </View>

                <View className="mt-4 p-5 bg-white dark:bg-slate-900 rounded-xl items-center border border-slate-100 dark:border-slate-700">
                  <QRCode
                    value={item.qrCode}
                    size={180}
                    color="#1e1b4b"
                    backgroundColor="#ffffff"
                  />
                  <Text className="font-mono text-sm font-semibold text-slate-700 dark:text-slate-300 mt-4 text-center">
                    {item.qrCode}
                  </Text>
                  <Text className="text-xs text-slate-400 mt-2 capitalize">
                    Status: {item.status}
                  </Text>
                </View>

                {event ? (
                  <Pressable
                    onPress={() => router.push(`/events/${event.slug}`)}
                    className="mt-3 flex-row items-center justify-center py-2"
                  >
                    <Text className="text-brand-500 font-medium text-sm">
                      View event details
                    </Text>
                    <Ionicons name="chevron-forward" size={16} color="#0A66C2" />
                  </Pressable>
                ) : null}
              </View>
            );
          }}
        />
      )}

      {capturePayload ? (
        <View
          pointerEvents="none"
          style={{ position: "absolute", left: -2000, top: 0, opacity: 1 }}
        >
          <ETicketCard
            ref={captureRef}
            ticket={capturePayload.ticket}
            event={capturePayload.event}
            userName={user?.fullName ?? "Guest"}
            userType={user?.accountType ?? "Member"}
            profilePhoto={user?.profilePhoto}
          />
        </View>
      ) : null}
    </View>
  );
}
