import { forwardRef } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Image } from "expo-image";
import QRCode from "react-native-qrcode-svg";
import { Avatar } from "@/components/feed/Avatar";
import type { CorpEvent, EventTicket } from "@/types/events";

const logo = require("../../../assets/corptube-logo-mark.png");

export interface ETicketCardProps {
  ticket: EventTicket;
  event: CorpEvent;
  userName: string;
  userType?: string;
  profilePhoto?: string;
}

function formatEventDate(startAt?: string) {
  if (!startAt) return "TBA";
  return new Date(startAt).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getSeatNumber(ticket: EventTicket) {
  if (ticket.seatNumber != null && ticket.seatNumber > 0) {
    return ticket.seatNumber;
  }
  const tierQty = ticket.tierId?.quantity ?? 500;
  return (parseInt(ticket._id.slice(-4), 16) % tierQty) + 1;
}

function shortTicketId(qrCode: string) {
  if (qrCode.length <= 22) return qrCode;
  return `${qrCode.slice(0, 12)}…${qrCode.slice(-6)}`;
}

export const ETicketCard = forwardRef<View, ETicketCardProps>(function ETicketCard(
  { ticket, event, userName, userType = "Member", profilePhoto },
  ref
) {
  const eventDate = formatEventDate(event.startAt);
  const venue = event.venue || event.city || "Venue TBA";
  const seatNo = getSeatNumber(ticket);

  return (
    <View ref={ref} collapsable={false} style={styles.outer}>
      <View style={styles.ticket}>
        <View style={styles.blueSection}>
          <View style={styles.blueHeader}>
            <Image source={logo} style={styles.logo} contentFit="cover" />
            <Text style={styles.siteUrl}>WWW.CORPTUBE.IN</Text>
          </View>

          <View style={styles.qrWrap}>
            <QRCode
              value={ticket.qrCode}
              size={150}
              color="#1e1b4b"
              backgroundColor="#ffffff"
            />
          </View>

          <Text style={styles.eTicketLabel}>E-TICKET</Text>
          <Text style={styles.eventPass}>EVENT PASS · {eventDate}</Text>
        </View>

        <View style={styles.dividerRow}>
          <View style={styles.dividerLeft} />
          <View style={styles.dividerNotch} />
          <View style={styles.dividerRight} />
        </View>

        <View style={styles.goldSection}>
          <View style={styles.eventHeader}>
            <Avatar uri={profilePhoto} name={userName} size={64} />
            <View style={styles.eventHeaderText}>
              <Text style={styles.officialEvent}>OFFICIAL EVENT</Text>
              <Text style={styles.eventTitle} numberOfLines={2}>
                {event.title}
              </Text>
            </View>
          </View>

          <View style={styles.detailsGrid}>
            <View style={styles.detailCol}>
              <Text style={styles.detailLabel}>Ticket ID</Text>
              <Text style={styles.detailValue}>{shortTicketId(ticket.qrCode)}</Text>
            </View>
            <View style={styles.detailCol}>
              <Text style={styles.detailLabel}>Seat</Text>
              <Text style={styles.seatValue}>#{seatNo}</Text>
            </View>

            <View style={styles.detailCol}>
              <Text style={styles.detailLabel}>Name</Text>
              <Text style={styles.detailValue} numberOfLines={1}>
                {userName}
              </Text>
            </View>
            <View style={styles.detailCol}>
              <Text style={styles.detailLabel}>User type</Text>
              <Text style={styles.detailValue}>{userType}</Text>
            </View>

            <View style={styles.detailCol}>
              <Text style={styles.detailLabel}>Date</Text>
              <Text style={styles.detailValue}>{eventDate}</Text>
            </View>
            <View style={styles.detailCol}>
              <Text style={styles.detailLabel}>Location</Text>
              <Text style={styles.detailValue} numberOfLines={2}>
                {venue}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  outer: {
    backgroundColor: "#0f172a",
    padding: 16,
    width: 360,
  },
  ticket: {
    borderRadius: 8,
    overflow: "hidden",
  },
  blueSection: {
    backgroundColor: "#312e81",
    paddingTop: 18,
    paddingBottom: 24,
    alignItems: "center",
  },
  blueHeader: {
    width: "100%",
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 10,
  },
  siteUrl: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 10,
    letterSpacing: 0.5,
  },
  qrWrap: {
    backgroundColor: "#ffffff",
    padding: 12,
    borderRadius: 14,
  },
  eTicketLabel: {
    color: "#ffffff",
    fontSize: 30,
    fontWeight: "800",
    marginTop: 18,
    letterSpacing: 1,
  },
  eventPass: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 12,
    marginTop: 8,
    textAlign: "center",
    paddingHorizontal: 16,
  },
  dividerRow: {
    height: 22,
    flexDirection: "row",
    backgroundColor: "#312e81",
  },
  dividerLeft: {
    flex: 1,
    backgroundColor: "#312e81",
  },
  dividerNotch: {
    width: 0,
    height: 0,
    borderLeftWidth: 14,
    borderRightWidth: 14,
    borderTopWidth: 22,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: "#fbbf24",
  },
  dividerRight: {
    flex: 1,
    backgroundColor: "#fbbf24",
  },
  goldSection: {
    backgroundColor: "#fbbf24",
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 24,
  },
  eventHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 18,
  },
  eventHeaderText: {
    flex: 1,
  },
  officialEvent: {
    color: "#4338ca",
    fontSize: 10,
    fontWeight: "800",
    marginBottom: 4,
  },
  eventTitle: {
    color: "#1e1b4b",
    fontSize: 18,
    fontWeight: "800",
    lineHeight: 22,
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 16,
  },
  detailCol: {
    width: "50%",
    paddingRight: 8,
  },
  detailLabel: {
    color: "#334155",
    fontSize: 11,
    marginBottom: 4,
  },
  detailValue: {
    color: "#0f172a",
    fontSize: 12,
    fontWeight: "700",
  },
  seatValue: {
    color: "#4338ca",
    fontSize: 20,
    fontWeight: "800",
  },
});
