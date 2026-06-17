import { useState } from "react";
import { View, Text, Pressable, ScrollView, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/ui/Button";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { ETicketCard } from "@/components/events/ETicketCard";
import { registerForEvent } from "@/services/events.service";
import { confirmEventPayment } from "@/services/payments.service";
import { useRazorpay } from "@/hooks/useRazorpay";
import { useAuth } from "@/hooks/useAuth";
import { EVENTS_QUERY_KEYS } from "@/constants/events";
import type { CorpEvent, EventTicket, TicketTier } from "@/types/events";
import type { FeedItem } from "@/types/feed";

import {
  isRegistrationClosed,
  isTierSoldOut,
  formatEventDateTime,
} from "@/utils/eventRegistration";

function getTierPricing(tier: TicketTier, post?: FeedItem) {
  const tierPaise = tier.pricePaise ?? 0;
  const postRupees = Number(post?.price) || 0;
  const amountPaise =
    tierPaise >= 100 ? tierPaise : Math.round(postRupees * 100);
  return {
    amountPaise,
    isPaid: amountPaise >= 100,
    displayRupees: amountPaise / 100,
  };
}

interface EventTicketPanelProps {
  event: CorpEvent;
  post?: FeedItem;
  initialTicket?: EventTicket | null;
}

export function EventTicketPanel({
  event,
  post,
  initialTicket,
}: EventTicketPanelProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();
  const { openCheckout } = useRazorpay();
  const { width: screenWidth } = useWindowDimensions();

  const [ticket, setTicket] = useState<EventTicket | null>(
    initialTicket ?? event.myTicket ?? null
  );
  const [registeringTierId, setRegisteringTierId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeTicket = ticket ?? event.myTicket ?? null;
  const ticketScale = Math.min(1, (screenWidth - 32) / 360);
  const registrationClosed = isRegistrationClosed(event);

  async function handleRegister(tier: TicketTier) {
    if (!isAuthenticated) {
      router.push("/(auth)/login");
      return;
    }
    if (!event.slug) return;

    setRegisteringTierId(tier._id);
    setError(null);

    try {
      const { amountPaise, isPaid } = getTierPricing(tier, post);

      if (isPaid) {
        const payment = await openCheckout({
          amountPaise,
          description: `${event.title} — ${tier.name}`,
        });
        const result = await confirmEventPayment({
          slug: event.slug,
          tierId: tier._id,
          amountPaise,
          ...payment,
        });
        setTicket((result?.ticket as EventTicket) ?? null);
      } else {
        const result = await registerForEvent({
          slug: event.slug,
          tierId: tier._id,
        });
        setTicket(result.ticket);
      }

      queryClient.invalidateQueries({ queryKey: EVENTS_QUERY_KEYS.tickets });
      queryClient.invalidateQueries({
        queryKey: EVENTS_QUERY_KEYS.detail(event.slug),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Registration failed";
      if (msg !== "Payment cancelled") setError(msg);
    } finally {
      setRegisteringTierId(null);
    }
  }

  if (activeTicket) {
    return (
      <View className="mt-4">
        <View className="flex-row items-center mb-3">
          <Ionicons name="checkmark-circle" size={22} color="#16A34A" />
          <Text className="ml-2 text-lg font-bold text-emerald-700 dark:text-emerald-300">
            Your ticket is confirmed
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingVertical: 4 }}
        >
          <View style={{ transform: [{ scale: ticketScale }] }}>
            <ETicketCard
              ticket={activeTicket}
              event={event}
              userName={user?.fullName ?? "Guest"}
              userType={user?.accountType ?? "Member"}
              profilePhoto={user?.profilePhoto}
            />
          </View>
        </ScrollView>

        <Pressable
          onPress={() => router.push("/events/checkin")}
          className="mt-4 flex-row items-center justify-center py-3 rounded-xl bg-brand-50 dark:bg-slate-800 border border-brand-100 dark:border-slate-700 active:opacity-90"
        >
          <Ionicons name="ticket-outline" size={18} color="#0A66C2" />
          <Text className="text-brand-500 font-semibold ml-2">View all my tickets</Text>
        </Pressable>
      </View>
    );
  }

  const tiers = event.tiers ?? [];

  return (
    <View className="mt-4">
      <View className="flex-row items-center gap-2 mb-3">
        <Ionicons name="calendar-outline" size={18} color="#0A66C2" />
        <Text className="text-sm text-slate-500 dark:text-slate-400">
          {formatEventDateTime(event.startAt)}
        </Text>
      </View>

      {event.registrationDeadline ? (
        <View className="flex-row items-center gap-2 mb-3">
          <Ionicons name="hourglass-outline" size={18} color="#64748B" />
          <Text className="text-sm text-slate-500 dark:text-slate-400">
            Register by {formatEventDateTime(event.registrationDeadline)}
          </Text>
        </View>
      ) : null}

      {event.venue || event.city ? (
        <View className="flex-row items-start gap-2 mb-4">
          <Ionicons name="location-outline" size={18} color="#64748B" />
          <Text className="text-sm text-slate-600 dark:text-slate-300 flex-1">
            {[event.venue, event.city].filter(Boolean).join(", ")}
          </Text>
        </View>
      ) : null}

      {error ? (
        <View className="mb-3">
          <AlertBanner message={error} />
        </View>
      ) : null}

      {registrationClosed ? (
        <View className="mb-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-4 py-3">
          <Text className="text-sm font-medium text-amber-800 dark:text-amber-200">
            Registration closed
          </Text>
        </View>
      ) : null}

      <Text className="text-lg font-bold text-slate-900 dark:text-white mb-3">
        Get Tickets
      </Text>

      {tiers.length === 0 ? (
        <Text className="text-slate-400">No ticket tiers available yet.</Text>
      ) : (
        tiers.map((tier) => {
          const soldOut = isTierSoldOut(tier);
          const disabled = soldOut || registrationClosed || registeringTierId !== null;
          const { isPaid, displayRupees } = getTierPricing(tier, post);
          const isRegistering = registeringTierId === tier._id;

          return (
            <View
              key={tier._id}
              className="flex-row items-center justify-between bg-white dark:bg-slate-800 rounded-xl p-4 mb-3 border border-slate-100 dark:border-slate-700"
            >
              <View className="flex-1 mr-3">
                <Text className="font-semibold text-slate-900 dark:text-white">
                  {tier.name}
                </Text>
                <Text className="text-sm text-slate-500 mt-0.5">
                  {isPaid ? `₹${displayRupees.toFixed(0)}` : "Free"} ·{" "}
                  {Math.max(0, tier.quantity - tier.sold)} left
                </Text>
              </View>
              <Button
                title={
                  soldOut
                    ? "Sold Out"
                    : registrationClosed
                      ? "Closed"
                      : isPaid
                        ? `Buy · ₹${displayRupees.toFixed(0)}`
                        : "Register"
                }
                size="sm"
                disabled={disabled}
                loading={isRegistering}
                onPress={() => handleRegister(tier)}
              />
            </View>
          );
        })
      )}
    </View>
  );
}
