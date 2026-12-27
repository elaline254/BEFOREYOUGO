# Supabase setup

## Local environment

Copy the example environment file and fill in the values from the BEFOREYOUGO Supabase project's API settings:

```bash
cp .env.example .env.local
```

Required variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

The publishable key is intended for browser clients. Never put a Supabase secret or service-role key in a `NEXT_PUBLIC_*` variable, and never commit `.env.local`.

## Authentication redirect configuration

In the Supabase Dashboard, open **Authentication → URL Configuration**:

- Set Site URL to `http://localhost:3000` for local development.
- Add `http://localhost:3000/auth/callback` to the allowed redirect URLs.
- Add the exact callback URL for every deployed preview or production hostname before testing there.

The login form constructs its redirect using the current browser origin. When testing via a LAN address or alternate hostname, that exact callback URL must also be allow-listed. Email sign-in must be enabled in the Email provider settings; enable email confirmation for new registrations.

## Client helpers

- `lib/supabase/client.ts` creates the browser client with `createBrowserClient`.
- `lib/supabase/server.ts` creates a request-scoped server client using Next.js cookies.
- `lib/supabase/proxy.ts` refreshes and verifies the request session and synchronizes refreshed cookies and Supabase cache headers.
- Root `proxy.ts` registers the session-refresh helper with Next.js 16.
- `app/auth/callback/route.ts` exchanges the PKCE authorization code for a cookie-backed session.
- `app/auth/logout/route.ts` signs out the current session.

The Proxy deliberately does not redirect unauthenticated visitors. Public browsing is a core BEFOREYOUGO requirement.

## Authorization boundary

Session refresh is not route authorization. Protected server actions, route handlers and pages must independently verify the user's identity with Supabase Auth and enforce the relevant ownership and role rules. PostgreSQL Row Level Security remains the database enforcement layer.

Use `getClaims()` to verify JWT claims in server-side authorization checks. Do not trust a session object read from cookies with `getSession()` as proof of identity. Use `getUser()` when a fresh user record from the Auth server is required.

Do not expose service-role or secret keys to browser code. Keep privileged operations server-only and introduce them only when a feature genuinely requires them.

For the complete registration, profile and sign-out behavior, see [docs/AUTHENTICATION.md](AUTHENTICATION.md).
