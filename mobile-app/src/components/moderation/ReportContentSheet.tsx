import { useState } from "react";
import {
  View,
  Text,
  Modal,
  Pressable,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  reportContent,
  REPORT_REASONS,
  type ReportReasonId,
} from "@/services/moderation.service";

interface ReportContentSheetProps {
  contentType: string;
  contentId: string;
  triggerClassName?: string;
}

export function ReportContentSheet({
  contentType,
  contentId,
}: ReportContentSheetProps) {
  const [visible, setVisible] = useState(false);
  const [reason, setReason] = useState<ReportReasonId>("spam");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    setSubmitting(true);
    try {
      const result = await reportContent({
        contentType,
        contentId,
        reason,
        details: details.trim() || undefined,
      });
      setVisible(false);
      setDetails("");
      Alert.alert(
        "Report submitted",
        result.message || "Thank you for helping keep CorpTube safe."
      );
    } catch (err) {
      Alert.alert(
        "Report failed",
        err instanceof Error ? err.message : "Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Pressable
        onPress={() => setVisible(true)}
        className="flex-row items-center gap-1 px-2 py-1"
        accessibilityLabel="Report content"
      >
        <Ionicons name="flag-outline" size={18} color="#64748B" />
        <Text className="text-xs text-slate-500">Report</Text>
      </Pressable>

      <Modal visible={visible} animationType="slide" transparent>
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-white dark:bg-slate-800 rounded-t-3xl max-h-[85%]">
            <View className="px-4 pt-4 pb-2 border-b border-slate-200 dark:border-slate-700">
              <Text className="text-lg font-bold text-slate-900 dark:text-white">
                Report content
              </Text>
              <Text className="text-sm text-slate-500 mt-1">
                Help us keep CorpTube safe for everyone.
              </Text>
            </View>

            <ScrollView className="px-4 py-3" keyboardShouldPersistTaps="handled">
              <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Reason
              </Text>
              {REPORT_REASONS.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => setReason(item.id)}
                  className={`flex-row items-center px-3 py-3 mb-2 rounded-xl border ${
                    reason === item.id
                      ? "border-brand-500 bg-brand-50 dark:bg-brand-900/30"
                      : "border-slate-200 dark:border-slate-700"
                  }`}
                >
                  <View
                    className={`w-4 h-4 rounded-full border-2 mr-3 items-center justify-center ${
                      reason === item.id ? "border-brand-500" : "border-slate-300"
                    }`}
                  >
                    {reason === item.id ? (
                      <View className="w-2 h-2 rounded-full bg-brand-500" />
                    ) : null}
                  </View>
                  <Text className="text-sm text-slate-800 dark:text-slate-200">
                    {item.label}
                  </Text>
                </Pressable>
              ))}

              <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 mt-2">
                Details (optional)
              </Text>
              <TextInput
                value={details}
                onChangeText={setDetails}
                placeholder="Tell us more..."
                placeholderTextColor="#94A3B8"
                multiline
                className="min-h-[80px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white mb-4"
              />
            </ScrollView>

            <View className="flex-row gap-3 px-4 py-4 border-t border-slate-200 dark:border-slate-700">
              <Pressable
                onPress={() => setVisible(false)}
                className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-slate-600 items-center"
              >
                <Text className="font-medium text-slate-700 dark:text-slate-300">Cancel</Text>
              </Pressable>
              <Pressable
                onPress={submit}
                disabled={submitting}
                className="flex-1 py-3 rounded-xl bg-red-600 items-center"
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="font-semibold text-white">Submit</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
