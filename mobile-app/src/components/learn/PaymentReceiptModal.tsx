import { Modal, View, Text, ScrollView, Pressable } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/Button";
import type { SkillBooking } from "@/types/payments";
import type { AuthUser } from "@/types/api";

function formatReceiptDate(date?: string) {
  return new Date(date ?? Date.now()).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

interface PaymentReceiptModalProps {
  visible: boolean;
  booking: SkillBooking | null;
  user?: AuthUser | null;
  onClose: () => void;
  onContinue: () => void;
}

export function PaymentReceiptModal({
  visible,
  booking,
  user,
  onClose,
  onContinue,
}: PaymentReceiptModalProps) {
  if (!booking) return null;

  const amountInr = (Number(booking.amountPaise ?? 0) / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent>
      <SafeAreaView className="flex-1 bg-slate-50 dark:bg-brand-900" edges={["top", "bottom"]}>
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-brand-50 dark:bg-slate-800">
          <View className="flex-row items-center">
            <Ionicons name="checkmark-circle" size={22} color="#16A34A" />
            <Text className="font-semibold text-lg text-slate-900 dark:text-white ml-2">
              Payment successful
            </Text>
          </View>
          <Pressable onPress={onClose} hitSlop={12}>
            <Ionicons name="close" size={24} color="#64748B" />
          </Pressable>
        </View>

        <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingVertical: 20 }}>
          <View className="items-center pb-5 border-b border-dashed border-slate-300 dark:border-slate-600">
            <Text className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
              CorpTube Payment Receipt
            </Text>
            <Text className="font-mono text-sm font-bold text-brand-600 mt-2">
              {booking.receiptNumber ?? "—"}
            </Text>
            <Text className="text-xs text-slate-500 mt-1">
              {formatReceiptDate(booking.createdAt)}
            </Text>
          </View>

          <View className="mt-5 space-y-4">
            <ReceiptRow label="Student" value={booking.studentName || user?.fullName || "—"} />
            <ReceiptRow label="Email" value={booking.userEmail || user?.email || "—"} />
            <ReceiptRow label="Course" value={booking.skillHeading ?? "—"} />
            <ReceiptRow label="Category" value={booking.skillName ?? "—"} />
            <ReceiptRow
              label="Payment method"
              value={(booking.paymentMethod ?? "razorpay").replace(/_/g, " ")}
            />
          </View>

          <View className="mt-5 bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700">
            <View className="flex-row justify-between mb-2">
              <Text className="text-sm text-slate-500">Course fee</Text>
              <Text className="text-sm font-medium text-slate-900 dark:text-white">
                ₹{Number(booking.skillPrice ?? 0).toLocaleString("en-IN")}
              </Text>
            </View>
            <View className="flex-row justify-between pt-2 border-t border-slate-100 dark:border-slate-700">
              <Text className="text-sm text-slate-500">Amount paid</Text>
              <Text className="text-base font-bold text-brand-600">₹{amountInr}</Text>
            </View>
            {booking.razorpayOrderId && booking.razorpayOrderId !== "—" ? (
              <Text className="text-xs text-slate-400 mt-3">Order ID: {booking.razorpayOrderId}</Text>
            ) : null}
            {booking.razorpayPaymentId && booking.razorpayPaymentId !== "—" ? (
              <Text className="text-xs text-slate-400 mt-1">
                Payment ID: {booking.razorpayPaymentId}
              </Text>
            ) : null}
            <Text className="text-xs text-emerald-600 font-medium mt-2 uppercase">
              Status: {booking.status ?? "paid"}
            </Text>
          </View>

          {booking.qrDataUrl ? (
            <View className="items-center mt-5">
              <Image
                source={{ uri: booking.qrDataUrl }}
                style={{ width: 112, height: 112, borderRadius: 12 }}
                contentFit="contain"
              />
            </View>
          ) : null}
        </ScrollView>

        <View className="px-4 pt-3 pb-2 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <Button title="Start learning" onPress={onContinue} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

function ReceiptRow({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Text className="text-xs text-slate-500 uppercase tracking-wide">{label}</Text>
      <Text className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">{value}</Text>
    </View>
  );
}
