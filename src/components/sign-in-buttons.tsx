"use client";

import { useAuth } from "@/lib/auth-context";
import { GithubIcon } from "@/components/github-icon";
import { GoogleIcon } from "@/components/google-icon";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold transition-transform disabled:opacity-50";

export function SignInButtons({
  variant = "compact",
}: {
  variant?: "compact" | "hero";
}) {
  const { loading, signIn } = useAuth();
  const size = variant === "hero" ? "px-6 py-3" : "px-4 py-2";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => void signIn("github")}
        disabled={loading}
        className={`${BASE} ${size} bg-invert-bg text-invert-fg hover:scale-[1.02] hover:bg-invert-hover`}
      >
        <GithubIcon size={variant === "hero" ? 18 : 16} />
        Entrar con GitHub
      </button>
      <button
        type="button"
        onClick={() => void signIn("google")}
        disabled={loading}
        className={`${BASE} ${size} border border-border-line bg-surface text-foreground hover:scale-[1.02] hover:border-clay`}
      >
        <GoogleIcon size={variant === "hero" ? 18 : 16} />
        Entrar con Google
      </button>
    </div>
  );
}
