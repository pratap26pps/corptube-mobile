import React, { Suspense, lazy } from "react";

const LazyGoogleSignIn = lazy(() =>
  import("./GoogleSignInSection").then((module) => ({
    default: module.GoogleSignInSection,
  }))
);

interface GoogleSignInBoundaryProps {
  disabled?: boolean;
}

/** Loads Google OAuth only when the auth screen renders — avoids breaking login on import errors. */
export function GoogleSignInBoundary({ disabled }: GoogleSignInBoundaryProps) {
  return (
    <Suspense fallback={null}>
      <LazyGoogleSignIn disabled={disabled} />
    </Suspense>
  );
}
