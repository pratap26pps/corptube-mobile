import { useState } from "react";
import { Text } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { AuthScreenLayout } from "@/components/auth/AuthScreenLayout";
import { AccountTypePicker } from "@/components/auth/AccountTypePicker";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  clearAuthErrors,
  completeGoogleSignup,
  setFieldErrors,
} from "@/store/slices/authSlice";
import type { AccountType } from "@/constants";
import { z } from "zod";

const googleSignupSchema = z.object({
  userId: z
    .string()
    .min(3, "User ID must be at least 3 characters")
    .max(20, "User ID must be less than 20 characters")
    .regex(/^[A-Za-z0-9_-]+$/, "User ID can only contain letters, numbers, '-' and '_'")
    .refine((val) => !/^\d+$/.test(val), {
      message: "User ID cannot be only numbers",
    }),
  accountType: z.enum(["Entrepreneur", "BusinessMan", "User", "Investor"], {
    errorMap: () => ({ message: "Please select a category" }),
  }),
  referralCode: z.string().optional(),
});

export default function GoogleSignupScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isLoading, error, fieldErrors } = useAppSelector((s) => s.auth);

  const params = useLocalSearchParams<{
    email?: string;
    name?: string;
    picture?: string;
  }>();

  const email = params.email ?? "";
  const name = params.name ?? "";
  const picture = params.picture ?? "";

  const [userId, setUserId] = useState("");
  const [accountType, setAccountType] = useState<AccountType | "">("");
  const [referralCode, setReferralCode] = useState("");

  async function handleContinue() {
    dispatch(clearAuthErrors());

    const parsed = googleSignupSchema.safeParse({
      userId,
      accountType,
      referralCode: referralCode.trim() || undefined,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = issue.path[0];
        if (typeof key === "string" && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      });
      dispatch(setFieldErrors(nextErrors));
      return;
    }

    if (!email || !name) {
      dispatch(setFieldErrors({ general: "Missing Google profile. Please try again." }));
      return;
    }

    const result = await dispatch(
      completeGoogleSignup({
        name,
        email,
        picture,
        userId: parsed.data.userId,
        accountType: parsed.data.accountType as AccountType,
        referralCode: parsed.data.referralCode,
      })
    );

    if (completeGoogleSignup.fulfilled.match(result)) {
      router.replace("/(tabs)/home");
    }
  }

  if (!email) {
    return (
      <AuthScreenLayout title="Google signup" subtitle="We could not load your Google profile.">
        <AlertBanner message="Please go back and try Continue with Google again." />
        <Button
          title="Back to sign in"
          onPress={() => router.replace("/(auth)/login")}
          className="mt-4"
        />
      </AuthScreenLayout>
    );
  }

  return (
    <AuthScreenLayout
      title="Complete your signup"
      subtitle="A few details to finish your Google account on CorpTube"
    >
      <AlertBanner message={error ?? fieldErrors.general ?? ""} />

      <Input label="Email" value={email} editable={false} />
      <Input label="Full Name" value={name} editable={false} className="mt-3" />

      <Input
        label="User ID"
        required
        value={userId}
        onChangeText={setUserId}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder="Choose a unique user ID"
        error={fieldErrors.userId}
        className="mt-3"
      />

      <AccountTypePicker
        value={accountType}
        onChange={setAccountType}
        error={fieldErrors.accountType}
      />

      <Input
        label="Referral Code"
        value={referralCode}
        onChangeText={setReferralCode}
        autoCapitalize="characters"
        placeholder="Optional"
        error={fieldErrors.referralCode}
        className="mt-3"
      />

      <Button
        title="Continue with Google"
        onPress={handleContinue}
        loading={isLoading}
        size="lg"
        className="mt-4"
      />

      <Button
        title="Back to sign in"
        variant="ghost"
        onPress={() => router.replace("/(auth)/login")}
        className="mt-3"
      />

      <Text className="text-center text-xs text-slate-400 mt-4">
        Signed in as {email}
      </Text>
    </AuthScreenLayout>
  );
}
