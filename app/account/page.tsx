import Link from "next/link";
import type { Metadata } from "next";
import { AuthForm } from "./auth-form";
import { getSafeLocalPath } from "@/lib/auth/safe-redirect";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Your BEFOREYOUGO account" };

type AccountPageProps = {
  searchParams: Promise<{
    error?: string;
    mode?: string;
    verified?: string;
    loggedOut?: string;
    next?: string;
  }>;
};

type CountyOption = {
  id: number;
  name: string;
};

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const params = await searchParams;
  const initialMode = params.mode === "login" ? "login" : "signup";
  const nextPath = getSafeLocalPath(params.next, "/account");
  const supabase = await createSupabaseServerClient();

  const [
    { data: claimsData },
    { data: countyRows, error: countiesError },
  ] = await Promise.all([
    supabase.auth.getClaims(),
    supabase.from("counties").select("id, name").order("id"),
  ]);

  const claims = claimsData?.claims;
  const userId = typeof claims?.sub === "string" ? claims.sub : null;
  const email = typeof claims?.email === "string" ? claims.email : null;
  const counties = (countyRows ?? []) as CountyOption[];

  if (userId) {
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("display_name, county_id")
      .eq("id", userId)
      .maybeSingle();

    const countyName =
      profile && counties.find((county) => county.id === profile.county_id)?.name;

    return (
      <main className="container page-shell">
        <div className="page-intro">
          <span className="eyebrow">Your BEFOREYOUGO account</span>
          <h1>You’re signed in.</h1>
          <p>
            Your account can buy and sell. Your profile county is separate from
            the location you choose for each item.
          </p>
        </div>

        <section className="auth-card account-card">
          {params.verified === "1" && (
            <p className="auth-success" role="status">
              Your email link was verified and your session is active.
            </p>
          )}
          {params.error === "signout" && (
            <p className="auth-error" role="alert">
              We couldn’t complete sign-out. Please try again.
            </p>
          )}

          {profileError || !profile ? (
            <div className="account-profile-warning" role="alert">
              <strong>Your profile could not be loaded.</strong>
              <p>
                Your sign-in succeeded, but the profile record is unavailable.
                Please sign out and try again. If the problem continues, contact
                support.
              </p>
              {email && <p className="account-email">{email}</p>}
            </div>
          ) : (
            <dl className="account-details">
              <div className="account-detail">
                <dt>Display name</dt>
                <dd>{profile.display_name}</dd>
              </div>
              <div className="account-detail">
                <dt>Email address</dt>
                <dd>{email ?? "Not available"}</dd>
              </div>
              <div className="account-detail">
                <dt>Profile county</dt>
                <dd>{countyName ?? "County not available"}</dd>
              </div>
            </dl>
          )}

          <p className="auth-hint account-privacy-note">
            Your email address is used for sign-in and is not part of your public
            seller profile. Your profile county does not limit where you can
            browse, buy or sell.
          </p>

          <div className="feature-links">
            <Link className="button button-primary" href="/sell">My listings</Link>
            <Link className="button button-secondary" href="/explore">Explore</Link>
          </div>

          <form action="/auth/logout" method="post">
            <button className="button button-secondary auth-submit" type="submit">
              Sign out
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="container page-shell">
      <div className="page-intro">
        <span className="eyebrow">Your BEFOREYOUGO account</span>
        <h1>Buy and sell in your community.</h1>
        <p>
          Browse freely. Create an account when you’re ready to save an item,
          contact a seller or list something of your own.
        </p>
      </div>

      {params.error === "auth" && (
        <p className="auth-error" role="alert">
          We couldn’t complete sign-in. The link may have expired or already
          been used. Please request a new one.
        </p>
      )}
      {params.error === "signout" && (
        <p className="auth-error" role="alert">
          We couldn’t complete sign-out. Please try again.
        </p>
      )}
      {params.loggedOut === "1" && (
        <p className="auth-success" role="status">
          You have been signed out of this device.
        </p>
      )}
      {params.verified === "1" && (
        <p className="auth-error" role="alert">
          The link was opened, but no active session was found. Please request a
          fresh sign-in link.
        </p>
      )}

      <AuthForm
        counties={counties}
        initialMode={initialMode}
        initialCountyId={45}
        countiesUnavailable={Boolean(countiesError)}
        nextPath={nextPath}
      />
    </main>
  );
}
