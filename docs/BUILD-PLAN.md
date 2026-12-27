# Build plan

Build in small, verifiable vertical slices. Avoid implementing speculative features ahead of user evidence.

## Phase 0 — foundation
- [x] Confirm repository and connected Supabase project
- [x] Record current live schema and security baseline
- [x] Install dependencies and verify typecheck/build
- [x] Add Supabase environment configuration and server/client helpers
- [x] Add a repeatable local setup guide

## Phase 1 — browse
- [x] Fetch unexpired available/reserved listings for guests (implementation complete; local build verification pending)
- [x] Live listing cards and public listing detail page
- [x] County, locality and category filters (locality options populate as locality records are added)
- [ ] Add explicit loading states and complete mobile/browser acceptance testing

## Phase 2 — seller
- [x] Implement email magic-link authentication, profile creation, account display and sign-out (end-to-end email test pending)
- [ ] Create/edit draft listing
- [ ] Upload and reorder listing photos
- [ ] Publish and manage seller listings
- [ ] Enforce 14-day expiry/reconfirmation behavior in UI and database

## Phase 3 — buyer
- [ ] Favourites
- [ ] One-to-one listing messages
- [ ] Unread state and notifications

## Phase 4 — launch readiness
- [ ] Report/block and moderation workflow
- [ ] Accessibility, performance and mobile testing
- [ ] RLS and storage policy tests (anon, owner, non-owner)
- [ ] Privacy/terms/safety content
- [ ] Kisii pilot feedback and fixes

## Definition of done for each slice
It works on a real mobile viewport, has loading/empty/error states, validates data on the server, respects RLS, has a basic test, and is documented only where a future contributor needs the information.
