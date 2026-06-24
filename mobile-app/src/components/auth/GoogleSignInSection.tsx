import { AuthDivider } from "@/components/auth/AuthDivider";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { useGoogleSignIn } from "@/hooks/useGoogleSignIn";

interface GoogleSignInSectionProps {
  disabled?: boolean;
}

export function GoogleSignInSection({ disabled }: GoogleSignInSectionProps) {
  const { signInWithGoogle, loading } = useGoogleSignIn();

  return (
    <>
      <AuthDivider />
      <GoogleAuthButton
        onPress={signInWithGoogle}
        loading={loading}
        disabled={disabled}
      />
    </>
  );
}
