# Supabase setup

This project uses Supabase Auth and PostgreSQL. Keep database changes in timestamped migrations under `supabase/migrations/`.

## 1. Create a development project

Create one Supabase project for development. Do not use a production project while building. Keep the project owner account secure and enable multi-factor authentication where available.

## 2. Apply the initial schema

In the Supabase dashboard, open **SQL Editor**, create a new query, paste the contents of:

`supabase/migrations/202612260001_initial_marketplace.sql`

Run it once against the empty development project. It creates the initial tables, seed categories and all 47 counties, plus Row Level Security policies. Do not rerun the migration manually after it succeeds; future changes should be new migrations.

## 3. Configure email sign-in

In **Authentication → URL Configuration**:

- Set the local Site URL to `http://localhost:3000` while developing.
- Add `http://localhost:3000/auth/callback` to the allowed redirect URLs.
- When a deployed preview or production domain exists, add its exact callback URL too.

The first account flow uses email magic links. For a new account, the user supplies a display name and county; a database trigger creates the profile. Email confirmation must be enabled. Configure the email sender and templates before inviting pilot users.

## 4. Add local environment values

Copy `.env.example` to `.env.local` and set:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

Use the project's publishable/anon key only. Never put the `service_role` secret in a `NEXT_PUBLIC_*` variable, source code, GitHub or a client bundle.

## 5. Verify the first setup

- Open `/account`, create a test account and follow the email link.
- Confirm a row appears in `public.profiles` with the selected county.
- Confirm anonymous users can read counties, categories and published listings only.
- Confirm a signed-in user can update their own profile but not another user's.
- Confirm a user cannot read another seller's exact item coordinates.
- Test using a separate browser/incognito session.

## Current scope and known gaps

The initial migration covers profiles, counties, localities, categories, listings, listing images, private item coordinates and favourites. Messaging, reports, moderation, notifications, storage bucket policies and scheduled 14-day expiry are not implemented yet. Do not treat this schema as production-complete until those controls and policy tests are added.
