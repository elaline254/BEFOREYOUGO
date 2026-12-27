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
- Listing images use a private Storage bucket named `listing-images`; current file limit is 6 MiB and accepted types are JPEG, PNG and WebP.
- Public listing discovery is currently scoped to available listings by RLS.
- Favourites are owner-scoped.

## Not yet represented in the live schema
Messaging/conversations, reports, blocks, notification preferences and admin audit workflows are not present in the verified public table list. Add them only when the corresponding product slice is ready, with migrations and RLS policies.
