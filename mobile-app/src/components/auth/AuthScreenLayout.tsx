import { type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  Text,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CorpTubeLogoMark } from "@/components/brand/CorpTubeLogoMark";

interface AuthScreenLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthScreenLayout({
  title,
  subtitle,
  children,
  footer,
}: AuthScreenLayoutProps) {
  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-brand-900">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingVertical: 32, justifyContent: "center" }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="mb-8 items-center">
            <CorpTubeLogoMark size={56} />
            <Text className="text-2xl font-bold text-slate-900 dark:text-white text-center mt-4">
              {title}
            </Text>
            {subtitle ? (
              <Text className="text-slate-500 dark:text-slate-400 text-center mt-2 text-base leading-6">
                {subtitle}
              </Text>
            ) : null}
          </View>

          <View className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm">
            {children}
          </View>

          {footer ? <View className="mt-6">{footer}</View> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
