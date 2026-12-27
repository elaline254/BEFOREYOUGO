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

## Not yet represented in the live schema

Messaging/conversations, reports, blocks, notification preferences and admin audit workflows are not present in the verified public table list. Add them only when the corresponding product slice is ready, with migrations and RLS policies.
