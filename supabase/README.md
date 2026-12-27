# Supabase setup

This project uses Supabase Auth and PostgreSQL. Keep database changes in timestamped migrations under `supabase/migrations/`.

## 1. Database setup

The migration `supabase/migrations/202612260001_initial_marketplace.sql` is intended for a **fresh, empty development database only**.

The connected BEFOREYOUGO Supabase project already has an existing schema and migration history. Do not paste this initial migration into that project, rerun it, or attempt to recreate its tables. Inspect the live schema first and apply only new, reviewed migrations for future changes.

For a separate empty development project, review the migration before applying it once through the Supabase SQL Editor. Future schema changes should be added as new migrations.

## 2. Configure email sign-in

In **Authentication → Sign In / Providers → Email**:

- Ensure email sign-in is enabled.
- Keep email confirmation enabled for new registrations.
- Review the confirmation and magic-link email templates.

In **Authentication → URL Configuration**:

- Set the local Site URL to `http://localhost:3000`.
- Add `http://localhost:3000/auth/callback` to the allowed redirect URLs.
- Add the exact `/auth/callback` URL for deployed preview and production hostnames before using them.

The application builds the callback URL from the current browser origin. When testing from a LAN IP or another hostname, add that exact callback URL to the allow list too.

The first account flow uses email magic links. Registration collects a display name and county; the `on_auth_user_created` database trigger creates the profile from the Auth user metadata. The account callback exchanges the PKCE code for a cookie-backed session.

## 3. Add local environment values

Copy `.env.example` to `.env.local` and set:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

Use the project's publishable key only in the browser. Never put a Supabase secret or service-role key in a `NEXT_PUBLIC_*` variable, source code, GitHub or a client bundle. Never commit `.env.local`.

## 4. Verify authentication

Follow the manual acceptance test in [docs/AUTHENTICATION.md](../docs/AUTHENTICATION.md).

At minimum, verify:

- A new email registration receives its confirmation link.
- The allowed callback URL returns to the local app.
- A row is created in `public.profiles` with the selected display name and county.
- The session and profile survive a page refresh.
- Existing users can sign in without creating a second profile.
- Sign-out clears the current browser session.
- Anonymous browsing still works.

## 5. Current scope and known gaps

The live project currently includes profiles, counties, localities, categories, listings, listing images, private item coordinates and favourites. Messaging, reports, moderation, notifications and the complete scheduled 14-day expiry workflow are separate implementation slices. Do not treat the current schema as production-complete until those controls and policy tests are added.
