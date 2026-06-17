import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { ModerationFeedback } from "@/types/moderation";

interface ModerationFeedbackPanelProps {
  message?: string;
  feedback: ModerationFeedback;
}

export function ModerationFeedbackPanel({
  message,
  feedback,
}: ModerationFeedbackPanelProps) {
  const { warnings, solutions, issues } = feedback;

  return (
    <View className="mb-4 rounded-2xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/40 p-4">
      <View className="flex-row items-start gap-2 mb-3">
        <Ionicons name="shield-outline" size={22} color="#DC2626" />
        <View className="flex-1">
          <Text className="text-base font-bold text-red-800 dark:text-red-200">
            Content not allowed
          </Text>
          {message ? (
            <Text className="text-sm text-red-700 dark:text-red-300 mt-1 leading-5">
              {message}
            </Text>
          ) : null}
        </View>
      </View>

      {warnings.length > 0 ? (
        <View className="mb-3">
          <Text className="text-sm font-semibold text-red-800 dark:text-red-200 mb-2">
            What we found
          </Text>
          {warnings.map((warning) => (
            <View key={warning} className="flex-row items-start gap-2 mb-1.5">
              <Text className="text-red-600 dark:text-red-400 mt-0.5">•</Text>
              <Text className="flex-1 text-sm text-red-700 dark:text-red-300 leading-5">
                {warning}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {issues.length > 0 ? (
        <View className="mb-3 gap-2">
          {issues.slice(0, 4).map((issue) => (
            <View
              key={`${issue.category}-${issue.field}-${issue.layer}`}
              className="rounded-xl bg-white/70 dark:bg-slate-900/50 px-3 py-2 border border-red-100 dark:border-red-900/30"
            >
              <Text className="text-xs font-semibold text-red-600 dark:text-red-400 uppercase tracking-wide">
                Check: {issue.fieldLabel}
              </Text>
              <Text className="text-sm text-slate-700 dark:text-slate-300 mt-1">
                {issue.solution}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {solutions.length > 0 ? (
        <View>
          <Text className="text-sm font-semibold text-emerald-800 dark:text-emerald-300 mb-2">
            How to fix & re-upload
          </Text>
          {solutions.map((solution) => (
            <View key={solution} className="flex-row items-start gap-2 mb-1.5">
              <Ionicons name="checkmark-circle-outline" size={16} color="#059669" />
              <Text className="flex-1 text-sm text-emerald-800 dark:text-emerald-200 leading-5">
                {solution}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
