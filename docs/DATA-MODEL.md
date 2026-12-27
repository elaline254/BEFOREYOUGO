# Data model

## Live Supabase baseline (verified 2026-12-27)

The connected BEFOREYOUGO Supabase project currently has these application tables:

| Table | Purpose |
|---|---|
| profiles | Public seller profile and profile county/locality |
| counties | County reference data |
| localities | Localities grouped by county |
| categories | Active listing categories |
| listings | Item, seller, price, condition, status and item location |
| listing_images | Private storage object paths attached to listings |
| favorites | User-to-listing saved items |
| private_listing_locations | Exact listing coordinates, separate from public listing location |

The live schema has migrations recorded through `standardize_muranga_county_name`. Do not recreate these tables or apply duplicate schema changes.

## Important boundaries

- `profiles.county_id` is the seller's profile county.
- `listings.item_county_id` and `item_locality_id` describe where the item is.
- `private_listing_locations` stores exact coordinates and is owner-restricted by current RLS policies.
- Listing images use a **private** Storage bucket named `listing-images`; current file limit is 6 MiB and accepted types are JPEG, PNG and WebP.
- Public listing discovery is limited by RLS to available/reserved listings whose `expires_at` is in the future. The application query applies the same conditions explicitly.
- Favourites are owner-scoped.
- Public seller profile reads expose the profile fields only; email and phone details are not selected for listing cards or detail pages.

## Live marketplace reads

The Next.js server-side marketplace query embeds the listing's category, item county, optional locality, public seller display name and image metadata through the existing foreign keys.

The image bucket remains private. The server creates 15-minute signed URLs for images belonging to listings the current caller is allowed to read; it does not make the bucket public or return exact pickup coordinates.

At the time of the browsing implementation, the live project had six active categories, all 47 counties, no locality records and no published listings. Therefore the correct initial UI is a genuine empty state, not invented sample inventory. County and category filters are database-backed; locality options will appear as locality records are added.

## Seller listing flow

The existing live schema already supports seller listings; this implementation does not add or alter tables, policies, buckets or database functions.

- A seller draft is inserted with the authenticated user's ID, `status = 'draft'`, and null publication/expiry values. The server action validates title (4–100 characters), description (10–3,000 characters), non-negative price, active category, county, optional locality-to-county match and condition. The database constraints and RLS policies remain the final enforcement boundary.
- The optional locality belongs to the selected item county. The seller's profile county is only a preselected convenience and does not constrain the item location.
- Draft photos are uploaded with the signed-in browser session to `<auth-user-id>/<listing-id>/<generated-filename>` in the private `listing-images` bucket. The storage policy permits only the draft owner to upload or delete these objects.
- A listing supports up to six JPEG, PNG or WebP photos, each no larger than 6 MiB. The first photo is the primary image. Photo metadata and sort order are saved to `listing_images`; photo objects are not publicly readable while the listing is a draft.
- Exact street addresses, approximate-area text and device coordinates are not collected by this form. Public listing location is the item county and optional town only.
- Publication calls the existing `public.publish_listing(p_listing_id)` function. It verifies ownership and an available stored photo, changes the status to `available`, sets `published_at`, and sets `expires_at` to 14 days after publication.
- Reconfirmation calls the existing `public.confirm_listing(p_listing_id)` function. Status changes call `public.set_listing_status(p_listing_id, p_status)`. These functions enforce the allowed transitions and ownership checks.
- Draft edit routes and seller dashboard queries are user-session scoped and protected by the existing row-level policies. The application never uses a service-role key for seller actions.

The user-facing flow is documented in [SELLER-FLOW.md](SELLER-FLOW.md). Local build and real owner/non-owner storage acceptance tests remain required before launch.

## Not yet represented in the live schema

Messaging/conversations, reports, blocks, notification preferences and admin audit workflows are not present in the verified public table list. Add them only when the corresponding product slice is ready, with migrations and RLS policies.
