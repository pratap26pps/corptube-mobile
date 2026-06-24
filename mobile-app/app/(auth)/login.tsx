import { useState } from "react";
import { Text } from "react-native";
import { useRouter } from "expo-router";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { AuthScreenLayout } from "@/components/auth/AuthScreenLayout";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  clearAuthErrors,
  loginUser,
  setFieldErrors,
} from "@/store/slices/authSlice";
import {
  flattenZodErrors,
  loginSchema,
} from "@/lib/validation/auth";
import { GoogleSignInBoundary } from "@/components/auth/GoogleSignInBoundary";

export default function LoginScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isLoading, error, fieldErrors } = useAppSelector((s) => s.auth);
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");

  async function handleLogin() {
    dispatch(clearAuthErrors());

    const parsed = loginSchema.safeParse({ userId, password });
    if (!parsed.success) {
      dispatch(setFieldErrors(flattenZodErrors(parsed.error)));
      return;
    }

    const result = await dispatch(loginUser(parsed.data));
    if (loginUser.fulfilled.match(result)) {
      router.replace("/(tabs)/home");
    }
  }

  return (
    <AuthScreenLayout
      title="Welcome back"
      subtitle="Sign in to continue your journey on CorpTube"
      footer={
        <Text className="text-center text-xs text-slate-400">
          By continuing, you agree to CorpTube&apos;s Terms and Privacy Policy.
        </Text>
      }
    >
      <AlertBanner message={error ?? ""} />

      <Input
        label="User ID"
        required
        value={userId}
        onChangeText={setUserId}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder="Enter your user ID"
        error={fieldErrors.userId}
      />

      <PasswordInput
        label="Password"
        required
        value={password}
        onChangeText={setPassword}
        placeholder="Enter your password"
        error={fieldErrors.password}
      />

      <Button
        title="Forgot password?"
        variant="ghost"
        size="sm"
        onPress={() => router.push("/(auth)/forgot-password")}
        className="self-end mb-4"
      />

      <Button
        title="Sign In"
        onPress={handleLogin}
        loading={isLoading}
        size="lg"
      />

      <GoogleSignInBoundary disabled={isLoading} />

      <Button
        title="Create account"
        variant="secondary"
        onPress={() => router.push("/(auth)/signup")}
        className="mt-3"
      />
    </AuthScreenLayout>
  );
}
