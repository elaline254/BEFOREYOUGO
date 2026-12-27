# Seller listing flow

## User path

1. A guest chooses **Post an item** and is sent to email sign-in.
2. The email callback returns them to the seller route they originally requested. Only same-origin local paths are accepted as return destinations.
3. A signed-in seller opens **My listings** or creates a new item.
4. The seller enters the item's details and its own county, with an optional town/locality. The profile county is only a default suggestion; it is not a constraint.
5. The seller can save a draft without photos, add up to six photos, move the photos to change their order, remove photos, and preview the buyer-facing information.
6. Publishing requires at least one uploaded photo. A successful publish appears in the marketplace and expires after 14 days.
7. The seller dashboard allows active listings to be marked reserved, available or sold, and allows supported listings to be archived. Expired available/reserved listings can be reconfirmed for another 14 days.

## Routes

| Route | Purpose |
|---|---|
| `/sell` | Signed-in seller dashboard and listing management |
| `/sell/new` | Create a new draft |
| `/sell/[id]/edit` | Edit an owned draft |
| `/listings/[id]` | Public detail page after publication |

All seller routes require a valid signed-in session. Access is still enforced by Supabase RLS; the route guard is not the authorization boundary.

## Validation and data handling

- The server validates title, description, non-negative price, active category, item county, locality-to-county membership and the allowed condition values before creating or updating a draft.
- The authenticated user's verified JWT subject supplies `seller_id`; the browser cannot assign a draft to another seller.
- The form does not collect an exact pickup address, GPS coordinates or the `approximate_area` field.
- Photo uploads use the authenticated browser Supabase client, never a service-role key.
- Photos are JPEG, PNG or WebP, at most 6 MiB each, with a maximum of six photos per listing.
- Photo objects live in the private `listing-images` bucket under `<user-id>/<listing-id>/`. The existing Storage RLS policy only allows the owner to upload/delete while the listing remains a draft.
- Photo metadata and ordering are maintained in `listing_images`. The first item has sort order zero and is treated as the primary photo.
- The publish and reconfirm operations are delegated to the existing database functions so the 14-day expiry and photo-existence rules remain authoritative.
- The seller dashboard uses only the current user's session and own-listing RLS. It does not use a service-role credential.

## Local verification

From the repository root:

```bash
npm run typecheck
npm run lint
npm run build
```

Then manually test with the signed-in owner account:

- Open `/sell/new`, save a valid draft without photos, and continue editing it.
- Add several JPEG/PNG/WebP photos; confirm invalid formats and files over 6 MiB are rejected.
- Move photos left/right, remove one, save, refresh and verify the order persists.
- Preview the listing, publish it, and confirm that it appears in Explore.
- Return to My listings; mark the item reserved, available and sold.
- Confirm that a different signed-in account cannot see or edit the first seller's draft or draft photos.
- Test expiry/reconfirmation in a non-production test listing or after a listing genuinely reaches expiry. Do not change live production listings solely to simulate the 14-day timer.

## Current data availability

The live project currently has no locality rows. County selection therefore works immediately while the optional town selector remains unavailable until locality seed data is added.
