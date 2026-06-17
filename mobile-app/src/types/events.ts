import type { FeedAuthor } from "./api";

export interface TicketTier {
  _id: string;
  name: string;
  pricePaise: number;
  quantity: number;
  sold: number;
}

export interface EventSponsor {
  _id: string;
  name: string;
  tier: string;
}

export interface EventTicket {
  _id: string;
  qrCode: string;
  status: string;
  seatNumber?: number;
  eventId?: CorpEvent | string;
  tierId?: { name: string; pricePaise: number; quantity?: number };
}

export interface CorpEvent {
  _id: string;
  slug: string;
  title: string;
  description?: string;
  imageUrl?: string;
  startAt: string;
  endAt?: string;
  registrationDeadline?: string;
  city?: string;
  venue?: string;
  type?: string;
  virtualUrl?: string;
  category?: string;
  organizerId?: FeedAuthor;
  tiers?: TicketTier[];
  sponsors?: EventSponsor[];
  myTicket?: EventTicket;
}

export interface TicketRegistrationResult {
  ticket: EventTicket;
  qrDataUrl?: string;
}
