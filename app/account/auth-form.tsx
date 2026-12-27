"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const counties = [
  [1, "Mombasa"], [2, "Kwale"], [3, "Kilifi"], [4, "Tana River"], [5, "Lamu"],
  [6, "Taita-Taveta"], [7, "Garissa"], [8, "Wajir"], [9, "Mandera"], [10, "Marsabit"],
  [11, "Isiolo"], [12, "Meru"], [13, "Tharaka-Nithi"], [14, "Embu"], [15, "Kitui"],
  [16, "Machakos"], [17, "Makueni"], [18, "Nyandarua"], [19, "Nyeri"], [20, "Kirinyaga"],
  [21, "Murang’a"], [22, "Kiambu"], [23, "Turkana"], [24, "West Pokot"], [25, "Samburu"],
  [26, "Trans Nzoia"], [27, "Uasin Gishu"], [28, "Elgeyo-Marakwet"], [29, "Nandi"], [30, "Baringo"],
  [31, "Laikipia"], [32, "Nakuru"], [33, "Narok"], [34, "Kajiado"], [35, "Kericho"],
  [36, "Bomet"], [37, "Kakamega"], [38, "Vihiga"], [39, "Bungoma"], [40, "Busia"],
  [41, "Siaya"], [42, "Kisumu"], [43, "Homa Bay"], [44, "Migori"], [45, "Kisii"],
  [46, "Nyamira"], [47, "Nairobi"],
] as const;

export function AuthForm({ initialMode = "signup" }: { initialMode?: "signup" | "login" }) {
  const [mode, setMode] = useState<"signup" | "login">(initialMode);
  const [displayName, setDisplayName] = useState("");
  const [countyId, setCountyId] = useState("45");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");

    try {
      const supabase = createSupabaseBrowserClient();
      const redirectTo = `${window.location.origin}/auth/callback`;
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: {
          emailRedirectTo: redirectTo,
          shouldCreateUser: mode === "signup",
          ...(mode === "signup"
            ? { data: { display_name: displayName.trim(), county_id: countyId } }
            : {}),
        },
      });
      if (authError) throw authError;
      setMessage("Check your email for your secure sign-in link. Open it on this device to continue.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-card">
      <div className="auth-tabs" role="tablist" aria-label="Account action">
        <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "auth-tab active" : "auth-tab"} onClick={() => { setMode("signup"); setMessage(""); setError(""); }}>Create account</button>
        <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "auth-tab active" : "auth-tab"} onClick={() => { setMode("login"); setMessage(""); setError(""); }}>Sign in</button>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        {mode === "signup" && <>
          <label htmlFor="display-name">Display name</label>
          <input id="display-name" autoComplete="name" minLength={2} maxLength={60} required value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="How people will see you" />
          <label htmlFor="county">Your county</label>
          <select id="county" required value={countyId} onChange={(event) => setCountyId(event.target.value)}>
            {counties.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
          <p className="auth-hint">You can browse anywhere in Kenya. Your county helps organise your profile; each item has its own location.</p>
        </>}
        <label htmlFor="email">Email address</label>
        <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
        <button className="button button-primary auth-submit" type="submit" disabled={busy}>
          {busy ? "Sending link…" : mode === "signup" ? "Create account" : "Send sign-in link"}
        </button>
      </form>
      {message && <p className="auth-success" role="status">{message}</p>}
      {error && <p className="auth-error" role="alert">{error}</p>}
      <p className="auth-hint auth-bottom">No password to remember. We’ll email you a one-time secure link.</p>
    </section>
  );
}
