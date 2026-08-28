"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { OnboardingForm } from "@/components/onboarding-form";
import type { UserProfile } from "@/lib/types";

export function Protected({
  children,
}: {
  children: (profile: UserProfile) => React.ReactNode;
}) {
  const { firebaseUser, profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !firebaseUser) router.replace("/");
  }, [loading, firebaseUser, router]);

  if (loading || !firebaseUser) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-clay border-t-transparent" />
      </div>
    );
  }

  if (!profile) {
    return <OnboardingForm />;
  }

  return <>{children(profile)}</>;
}
