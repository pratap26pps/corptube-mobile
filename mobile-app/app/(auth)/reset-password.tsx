import { useState } from "react";
import { Text } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { AuthScreenLayout } from "@/components/auth/AuthScreenLayout";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  clearAuthErrors,
  resetPassword,
  setFieldErrors,
} from "@/store/slices/authSlice";
import {
  flattenZodErrors,
  resetPasswordSchema,
} from "@/lib/validation/auth";

export default function ResetPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ token?: string; email?: string }>();
  const dispatch = useAppDispatch();
  const { isLoading, error, fieldErrors } = useAppSelector((s) => s.auth);

  const token = typeof params.token === "string" ? params.token : "";
  const email = typeof params.email === "string" ? params.email : "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit() {
    dispatch(clearAuthErrors());
    setSuccess(false);

    const parsed = resetPasswordSchema.safeParse({
      newPassword,
      confirmPassword,
      token,
      email,
    });

    if (!parsed.success) {
      dispatch(setFieldErrors(flattenZodErrors(parsed.error)));
      return;
    }

    const result = await dispatch(
      resetPassword({
        token: parsed.data.token,
        email: parsed.data.email,
        password: parsed.data.newPassword,
      })
    );

    if (resetPassword.fulfilled.match(result)) {
      setSuccess(true);
      setTimeout(() => router.replace("/(auth)/login"), 1500);
    }
  }

  if (!token || !email) {
    return (
      <AuthScreenLayout
        title="Invalid link"
        subtitle="This password reset link is missing or expired."
      >
        <Button
          title="Request new reset link"
          onPress={() => router.replace("/(auth)/forgot-password")}
        />
        <Button
          title="Back to sign in"
          variant="ghost"
          onPress={() => router.replace("/(auth)/login")}
          className="mt-3"
        />
      </AuthScreenLayout>
    );
  }

  return (
    <AuthScreenLayout
      title="Set new password"
      subtitle={`Create a new password for ${email}`}
    >
      {success ? (
        <AlertBanner
          message="Password reset successfully! Redirecting to sign in..."
          variant="success"
        />
      ) : (
        <AlertBanner message={error ?? ""} />
      )}

      <PasswordInput
        label="New Password"
        required
        value={newPassword}
        onChangeText={setNewPassword}
        placeholder="Enter new password"
        error={fieldErrors.newPassword}
      />

      <PasswordInput
        label="Confirm Password"
        required
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        placeholder="Confirm new password"
        error={fieldErrors.confirmPassword}
      />

      <Text className="text-xs text-slate-400 mb-4">
        At least 6 characters with uppercase, lowercase, number, and symbol. No spaces.
      </Text>

      <Button
        title="Reset Password"
        onPress={handleSubmit}
        loading={isLoading}
        size="lg"
      />
    </AuthScreenLayout>
  );
}
