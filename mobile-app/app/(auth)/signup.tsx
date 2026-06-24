import { useState } from "react";
import { useRouter } from "expo-router";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { AuthScreenLayout } from "@/components/auth/AuthScreenLayout";
import { AccountTypePicker } from "@/components/auth/AccountTypePicker";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  clearAuthErrors,
  sendSignupOtp,
  setFieldErrors,
} from "@/store/slices/authSlice";
import type { AccountType } from "@/constants";
import {
  flattenZodErrors,
  signupSchema,
} from "@/lib/validation/auth";
import { GoogleSignInBoundary } from "@/components/auth/GoogleSignInBoundary";

export default function SignupScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isLoading, error, fieldErrors } = useAppSelector((s) => s.auth);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [accountType, setAccountType] = useState<AccountType | "">("");
  const [password, setPassword] = useState("");
  const [referredBy, setReferredBy] = useState("");

  async function handleSignup() {
    dispatch(clearAuthErrors());

    const payload = {
      fullName,
      email,
      userId,
      accountType: accountType as AccountType,
      password,
      referredBy: referredBy.trim() || undefined,
    };

    const parsed = signupSchema.safeParse(payload);
    if (!parsed.success) {
      dispatch(setFieldErrors(flattenZodErrors(parsed.error)));
      return;
    }

    const result = await dispatch(sendSignupOtp(parsed.data));
    if (sendSignupOtp.fulfilled.match(result)) {
      router.push("/(auth)/otp");
    }
  }

  return (
    <AuthScreenLayout
      title="Create account"
      subtitle="Join India's professional network for students and builders"
    >
      <AlertBanner message={error ?? ""} />

      <Input
        label="Full Name"
        required
        value={fullName}
        onChangeText={setFullName}
        placeholder="Your full name"
        autoCapitalize="words"
        error={fieldErrors.fullName}
      />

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

      <Input
        label="User ID"
        required
        value={userId}
        onChangeText={setUserId}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder="Choose a unique user ID"
        error={fieldErrors.userId}
      />

      <AccountTypePicker
        value={accountType}
        onChange={setAccountType}
        error={fieldErrors.accountType}
      />

      <PasswordInput
        label="Password"
        required
        value={password}
        onChangeText={setPassword}
        placeholder="Create a strong password"
        error={fieldErrors.password}
      />

      <Input
        label="Referral Code"
        value={referredBy}
        onChangeText={setReferredBy}
        autoCapitalize="characters"
        placeholder="Optional"
        hint="Have a referral code? Enter it here."
        error={fieldErrors.referredBy}
      />

      <Button
        title="Continue"
        onPress={handleSignup}
        loading={isLoading}
        size="lg"
        className="mt-2"
      />

      <GoogleSignInBoundary disabled={isLoading} />

      <Button
        title="Already have an account? Sign in"
        variant="ghost"
        onPress={() => router.replace("/(auth)/login")}
        className="mt-3"
      />
    </AuthScreenLayout>
  );
}
