"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/src/features/context/auth-context";
import { API_URL } from "@/src/shared/api/base";
import { consumeOAuthState } from "@/src/shared/api/oauth-state";
import { apiFetchAuth } from "@/src/shared/api/auth.client";

export default function FacebookCallbackClient() {
  const params = useSearchParams();
  const { login } = useAuth();
  const exchangeStarted = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (exchangeStarted.current) return;
    exchangeStarted.current = true;

    const code = params.get("code");
    const state = consumeOAuthState("facebook", params.get("state"));
    if (!code || !state) {
      setError("Sign-in could not be verified. Please start again.");
      return;
    }

    type LoginResponse = {
      access: string;
      refresh: string;
      user: Parameters<typeof login>[2];
    };

    async function exchange({ returnTo, linkAccount }: NonNullable<typeof state>) {
      try {
        const endpoint = "/api/auth/facebook/";
        const options = {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, link_account: linkAccount }),
        };
        let tokens: LoginResponse;
        if (linkAccount) {
          tokens = await apiFetchAuth<LoginResponse>(endpoint, options);
        } else {
          const response = await fetch(`${API_URL}${endpoint}`, options);
          const data = await response.json();
          if (!response.ok) throw new Error(data.detail || "Facebook sign-in failed.");
          tokens = data;
        }

        await login(tokens.access, tokens.refresh, tokens.user);
        window.location.replace(returnTo);
      } catch (error) {
        setError(error instanceof Error ? error.message : "Sign-in failed. Please try again.");
      }
    }

    void exchange(state);
  }, [params, login]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-white text-black">
      <p role="status">{error || "Signing in with Facebook..."}</p>
      {error && <Link href="/login" className="underline">Back to sign in</Link>}
    </div>
  );
}
