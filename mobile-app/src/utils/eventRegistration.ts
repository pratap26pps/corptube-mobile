import type { CorpEvent, TicketTier } from "@/types/events";

export function isRegistrationClosed(event?: Pick<CorpEvent, "registrationDeadline"> | null) {
  if (!event?.registrationDeadline) return false;
  return Date.now() > new Date(event.registrationDeadline).getTime();
}

export function isTierSoldOut(tier?: TicketTier | null) {
  if (!tier) return false;
  return tier.sold >= tier.quantity;
}

export function isEventSoldOut(tiers?: TicketTier[] | null) {
  if (!tiers?.length) return false;
  return tiers.every((tier) => isTierSoldOut(tier));
}

export function canRegisterForEvent(
  event?: Pick<CorpEvent, "registrationDeadline"> | null,
  tiers?: TicketTier[] | null
) {
  return !isRegistrationClosed(event) && !isEventSoldOut(tiers);
}

export function formatEventDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
