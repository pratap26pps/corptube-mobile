import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Button } from "@/components/ui/Button";
import { OtpInput } from "@/components/ui/OtpInput";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { AuthScreenLayout } from "@/components/auth/AuthScreenLayout";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  clearAuthErrors,
  resendSignupOtp,
  verifySignupOtp,
} from "@/store/slices/authSlice";
import { getPendingSignup } from "@/utils/secureStorage";
import type { PendingSignup } from "@/types/auth";
import { useOtpTimer } from "@/hooks/useOtpTimer";
import { otpSchema } from "@/lib/validation/auth";

export default function OtpScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((s) => s.auth);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [pending, setPending] = useState<PendingSignup | null>(null);
  const [loadError, setLoadError] = useState("");
  const { canResend, label, start } = useOtpTimer(60);

  useEffect(() => {
    start(60);
    getPendingSignup<PendingSignup>().then((data) => {
      if (!data) {
        setLoadError("Signup data missing. Please start over.");
        return;
      }
      setPending(data);
    });
  }, [start]);

  async function handleVerify() {
    if (!pending) return;
    dispatch(clearAuthErrors());
    setOtpError("");

    const parsed = otpSchema.safeParse({ code: otp });
    if (!parsed.success) {
      setOtpError(parsed.error.issues[0]?.message ?? "Invalid OTP");
      return;
    }

    const result = await dispatch(
      verifySignupOtp({ ...pending, code: parsed.data.code })
    );
    if (verifySignupOtp.fulfilled.match(result)) {
      router.replace("/(tabs)/home");
    }
  }

  async function handleResend() {
    if (!pending || !canResend) return;
    const result = await dispatch(resendSignupOtp(pending));
    if (resendSignupOtp.fulfilled.match(result)) {
      start(60);
      setOtp("");
    }
  }

  if (loadError) {
    return (
      <AuthScreenLayout title="Verification" subtitle={loadError}>
        <Button
          title="Go to Sign up"
          onPress={() => router.replace("/(auth)/signup")}
        />
      </AuthScreenLayout>
    );
  }

  return (
    <AuthScreenLayout
      title="Verify your email"
      subtitle={
        pending
          ? `Enter the 6-digit code sent to ${pending.email}`
          : "Loading..."
      }
    >
      <AlertBanner message={error ?? ""} />

      <View className="mb-8">
        <OtpInput
          value={otp}
          onChange={setOtp}
          error={otpError}
        />
      </View>

      <Button
        title="Verify & Continue"
        onPress={handleVerify}
        loading={isLoading}
        disabled={otp.length !== 6}
        size="lg"
      />

      <Button
        title={label}
        variant="ghost"
        onPress={handleResend}
        disabled={!canResend || isLoading}
        className="mt-3"
      />

      <Button
        title="Back to sign up"
        variant="ghost"
        onPress={() => router.replace("/(auth)/signup")}
        className="mt-2"
      />

      <Text className="text-center text-xs text-slate-400 mt-6">
        Didn&apos;t receive the code? Check spam or resend after the timer.
      </Text>
    </AuthScreenLayout>
  );
}
