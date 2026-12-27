import type { Metadata } from "next";
import { AuthForm } from "./auth-form";

export const metadata: Metadata = { title: "Create account or sign in" };

type AccountPageProps = { searchParams: Promise<{ error?: string; mode?: string }> };

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const params = await searchParams;
  const initialMode = params.mode === "login" ? "login" : "signup";
  return (
    <main className="container page-shell">
      <div className="page-intro">
        <span className="eyebrow">Your BEFOREYOUGO account</span>
        <h1>Buy and sell in your community.</h1>
        <p>Browse freely. Create an account when you’re ready to save an item, contact a seller or list something of your own.</p>
      </div>
      {params.error && <p className="auth-error" role="alert">We couldn’t complete sign-in. The link may have expired. Please request a new one.</p>}
      <AuthForm initialMode={initialMode} />
    </main>
  );
}
