"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/src/features/context/auth-context";
import { API_URL } from "@/src/shared/api/base";
import { consumeOAuthState } from "@/src/shared/api/oauth-state";

export default function GoogleCallbackClient() {
  const params = useSearchParams();
  const { login } = useAuth();
  const exchangeStarted = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (exchangeStarted.current) return;
    exchangeStarted.current = true;

    const code = params.get("code");
    const returnTo = consumeOAuthState("google", params.get("state"))?.returnTo;
    if (!code || !returnTo) {
      setError("Sign-in could not be verified. Please start again.");
      return;
    }

    async function exchange(destination: string) {
      try {
        const response = await fetch(`${API_URL}/api/auth/google/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
        const tokens = await response.json();
        if (!response.ok || !tokens.access) {
          setError(tokens.detail || "Google sign-in failed.");
          return;
        }

        const userResponse = await fetch(`${API_URL}/api/users/me/`, {
          headers: { Authorization: `Bearer ${tokens.access}` },
        });
        if (!userResponse.ok) throw new Error("Could not load account.");

        await login(tokens.access, tokens.refresh, await userResponse.json());
        window.location.replace(destination);
      } catch {
        setError("Sign-in failed. Please try again.");
      }
    }

    void exchange(returnTo);
  }, [params, login]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-white text-black">
      <p role="status">{error || "Signing in with Google?"}</p>
      {error && <Link href="/login" className="underline">Back to sign in</Link>}
    </div>
  );
}
