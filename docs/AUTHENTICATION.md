# Authentication and account setup

## Current implementation

BEFOREYOUGO currently uses passwordless email magic links through Supabase Auth.

- Guests can browse without signing in.
- Registration collects a display name, county and email address.
- County options are loaded from `public.counties`; the application does not maintain a duplicate county list.
- Kisii County is preselected when it is present in the database, but users can choose any county.
- Login collects only an email address and does not create a new account.
- Registration sends `display_name` and `county_id` as Auth user metadata.
- The existing `on_auth_user_created` database trigger creates the corresponding `public.profiles` row.
- The callback exchanges the PKCE authorization code for a cookie-backed session.
- The account page verifies the session with `auth.getClaims()` and reads the signed-in user's public profile.
- Sign-out uses a POST route and ends the current session on this device.

The public profile contains display name and profile county. Do not add email addresses, phone numbers or precise pickup details to the public profile table.

## Supabase configuration

In **Authentication → URL Configuration**:

- Set the local Site URL to `http://localhost:3000`.
- Add `http://localhost:3000/auth/callback` to the allowed redirect URLs.
- Add the exact callback URL for each deployed preview or production hostname before testing links from that hostname.

The application builds its callback URL from the browser's current origin. If you access the development server through a LAN IP or another hostname instead of `localhost`, that exact callback URL must also be allowed in Supabase.

In **Authentication → Sign In / Providers → Email**, ensure email sign-in is enabled and email confirmation is enabled for new registrations. Supabase's email template and SMTP configuration determine the message users receive.

## Account flow

1. A visitor opens `/account` and chooses **Create account**.
2. The form loads county options from Supabase and sends a magic-link request with the display name and county metadata.
3. Supabase creates the Auth user; the database trigger creates the profile using the submitted metadata.
4. The user opens the email link in the same browser where registration began.
5. Supabase redirects to `/auth/callback`; the route exchanges the PKCE code for a session.
6. The user lands on `/account`, where the verified session and profile are displayed.
7. The session remains available through the cookie-based SSR client and root Next.js `proxy.ts`.
8. The user signs out through `POST /auth/logout`.

The current implementation does not use passwords or phone OTP. Email magic links are the first implementation, not a permanent decision that phone verification will never be offered.

## Manual acceptance test

Use an email address you control and a fresh browser session.

- [ ] Open the homepage and explore pages while signed out.
- [ ] Open `/account`; confirm the county selector is populated from Supabase and Kisii is selected by default.
- [ ] Register with a new email address, display name and county.
- [ ] Confirm the email arrives and the link returns to the local `/auth/callback` URL.
- [ ] Confirm the account page shows the display name, email and selected county.
- [ ] Refresh `/account`; confirm the session and profile remain available.
- [ ] Open another page and return to `/account`; confirm the session persists.
- [ ] Sign out; confirm the account page returns to the guest form.
- [ ] Sign in again with the same email; confirm the existing profile is shown and no duplicate profile is created.
- [ ] Try an expired or already-used link; confirm a useful error is shown.
- [ ] Confirm a profile row exists for the Auth user and that its county matches the submitted selection.

Do not use someone else's email address for testing. Avoid repeatedly requesting links because Auth email rate limits may apply.

## Security boundaries

- The root Proxy refreshes sessions; it does not grant access to protected features.
- Each protected route, server action and database operation must independently verify identity and ownership.
- PostgreSQL RLS remains the database enforcement layer.
- User-editable Auth metadata is used only for profile display fields during account creation. Never use it to grant roles or permissions.
- Sign-out is scoped to the current session.
- Never expose a Supabase secret or service-role key in browser code.

## Before public launch

- Configure a reliable transactional email provider and branded templates.
- Review Auth rate limits and abuse monitoring.
- Test registration, login, logout, expired links and reused links with separate accounts.
- Add account deletion/export and data-retention workflows.
- Test RLS as anonymous, authenticated owner and authenticated non-owner.
- Review Kenyan data-protection obligations and publish appropriate privacy and account terms.
