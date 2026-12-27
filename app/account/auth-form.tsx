"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type CountyOption = {
  id: number;
  name: string;
};

type AuthFormProps = {
  counties: CountyOption[];
  initialMode?: "signup" | "login";
  initialCountyId?: number;
  countiesUnavailable?: boolean;
  nextPath?: string;
};

export function AuthForm({
  counties,
  initialMode = "signup",
  initialCountyId = 45,
  countiesUnavailable = false,
  nextPath = "/account",
}: AuthFormProps) {
  const [mode, setMode] = useState<"signup" | "login">(initialMode);
  const [displayName, setDisplayName] = useState("");
  const [countyId, setCountyId] = useState(() => {
    const preferred = counties.find((county) => county.id === initialCountyId);
    return String(preferred?.id ?? counties[0]?.id ?? "");
  });
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function changeMode(nextMode: "signup" | "login") {
    setMode(nextMode);
    setMessage("");
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = displayName.trim();
    const selectedCountyId = Number(countyId);

    if (mode === "signup") {
      if (normalizedName.length < 2 || normalizedName.length > 60) {
        setError("Enter a display name between 2 and 60 characters.");
        return;
      }

      if (!counties.some((county) => county.id === selectedCountyId)) {
        setError("Choose a valid county before creating your account.");
        return;
      }
    }

    setBusy(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const callbackUrl = new URL("/auth/callback", window.location.origin);
      callbackUrl.searchParams.set("next", nextPath);

      const { error: authError } = await supabase.auth.signInWithOtp({
        email: normalizedEmail,
        options: {
          emailRedirectTo: callbackUrl.toString(),
          shouldCreateUser: mode === "signup",
          ...(mode === "signup"
            ? {
                data: {
                  display_name: normalizedName,
                  county_id: selectedCountyId,
                },
              }
            : {}),
        },
      });

      if (authError) {
        const rateLimited =
          authError.code === "over_email_send_rate_limit" ||
          /rate limit|too many requests/i.test(authError.message);

        throw new Error(
          rateLimited
            ? "Too many sign-in emails have been requested. Please wait a little before trying again."
            : "We couldn't send the sign-in email. Check the address and try again."
        );
      }

      setMessage(
        mode === "signup"
          ? "Check your inbox for a confirmation link. Open it on this device to finish creating your account."
          : "If an account exists for this email address, a secure sign-in link has been sent."
      );
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-card">
      <div className="auth-tabs" role="tablist" aria-label="Account action">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signup"}
          className={mode === "signup" ? "auth-tab active" : "auth-tab"}
          onClick={() => changeMode("signup")}
        >
          Create account
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          className={mode === "login" ? "auth-tab active" : "auth-tab"}
          onClick={() => changeMode("login")}
        >
          Sign in
        </button>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        {mode === "signup" && (
          <>
            <label htmlFor="display-name">Display name</label>
            <input
              id="display-name"
              name="displayName"
              autoComplete="name"
              minLength={2}
              maxLength={60}
              required
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="How people will see you"
            />

            <label htmlFor="county">Your county</label>
            <select
              id="county"
              name="countyId"
              required
              value={countyId}
              onChange={(event) => setCountyId(event.target.value)}
              disabled={counties.length === 0}
            >
              {counties.map((county) => (
                <option key={county.id} value={county.id}>
                  {county.name}
                </option>
              ))}
            </select>
            {countiesUnavailable || counties.length === 0 ? (
              <p className="auth-error" role="alert">
                County information is temporarily unavailable. You can still sign in, but account creation is paused until it loads.
              </p>
            ) : (
              <p className="auth-hint">
                Your county helps organise your profile. You can browse and buy anywhere in Kenya, and every listing has its own item location.
              </p>
            )}
          </>
        )}

        <label htmlFor="email">Email address</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
        />

        <button
          className="button button-primary auth-submit"
          type="submit"
          disabled={
            busy ||
            (mode === "signup" &&
              (counties.length === 0 || !countyId || countiesUnavailable))
          }
        >
          {busy
            ? "Sending link…"
            : mode === "signup"
              ? "Create account"
              : "Send sign-in link"}
        </button>
      </form>

      {message && (
        <p className="auth-success" role="status" aria-live="polite">
          {message}
        </p>
      )}
      {error && (
        <p className="auth-error" role="alert" aria-live="assertive">
          {error}
        </p>
      )}

      <p className="auth-hint auth-bottom">
        Passwordless sign-in. We’ll email you a one-time secure link.
      </p>
    </section>
  );
}
