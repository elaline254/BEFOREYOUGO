# Security and privacy

## Non-negotiables
- Enable and maintain Row Level Security on every exposed application table.
- Treat the browser as untrusted. Validate ownership, status transitions, file metadata and user input on the server/database.
- Never expose Supabase service-role or secret keys to the browser. Only publishable/anon credentials may be public.
- Never commit real environment files, access tokens, service keys or passwords.
- Keep exact pickup coordinates and private contact information out of public listing payloads.
- Use private Storage for listing images and authorize access through policies or short-lived signed URLs as appropriate.
- Do not use user-editable profile metadata as an authorization source.

## Current verified baseline
RLS policies exist for the current public tables. Public/guest reads are limited by policy to reference data, public profiles, visible listing data and images associated with visible listings. Seller writes and favourites are owner-scoped. Exact listing locations have owner-only policies. The `listing-images` bucket is private.

These observations are a point-in-time inventory, not a security certification. Re-run Supabase security checks after schema or policy changes and test as anon, authenticated owner and authenticated non-owner.

## User safety
Explain that users arrange inspection, payment and collection directly in the MVP. Never imply that identity checks or platform moderation guarantee a safe transaction. Provide report/block paths before opening the marketplace to broad public use.

## Data protection
Collect only information needed for the service, explain its use, set retention rules, and review Kenyan data-protection obligations before public launch.
