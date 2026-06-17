import { useState } from "react";
import { Text } from "react-native";
import { useRouter } from "expo-router";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { AuthScreenLayout } from "@/components/auth/AuthScreenLayout";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  clearAuthErrors,
  requestPasswordReset,
  setFieldErrors,
} from "@/store/slices/authSlice";
import {
  flattenZodErrors,
  forgotPasswordSchema,
} from "@/lib/validation/auth";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isLoading, error, fieldErrors } = useAppSelector((s) => s.auth);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit() {
    dispatch(clearAuthErrors());
    setSent(false);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      dispatch(setFieldErrors(flattenZodErrors(parsed.error)));
      return;
    }

    const result = await dispatch(requestPasswordReset(parsed.data.email));
    if (requestPasswordReset.fulfilled.match(result)) {
      setSent(true);
    }
  }

  return (
    <AuthScreenLayout
      title="Reset password"
      subtitle="We'll send a reset link to your email address"
    >
      {sent ? (
        <AlertBanner
          message="Password reset link sent! Check your email and open the link on this device."
          variant="success"
        />
      ) : (
        <AlertBanner message={error ?? ""} />
      )}

      <Input
        label="Email"
        required
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        placeholder="you@email.com"
        error={fieldErrors.email}
      />

      <Button
        title="Send reset link"
        onPress={handleSubmit}
        loading={isLoading}
        size="lg"
      />

      <Button
        title="Back to sign in"
        variant="ghost"
        onPress={() => router.replace("/(auth)/login")}
        className="mt-3"
      />

      <Text className="text-center text-xs text-slate-400 mt-6">
        The reset link opens in your browser. After resetting, return here to sign in.
      </Text>
    </AuthScreenLayout>
  );
}
