# Build plan

Build in small, verifiable vertical slices. Avoid implementing speculative features ahead of user evidence.

## Phase 0 — foundation
- [x] Confirm repository and connected Supabase project
- [x] Record current live schema and security baseline
- [x] Install dependencies and verify the foundation typecheck/build
- [x] Add Supabase environment configuration and server/client helpers
- [x] Add a repeatable local setup guide

## Phase 1 — browse
- [x] Fetch unexpired available/reserved listings for guests (implementation complete; local verification still required)
- [x] Live listing cards and public listing detail page
- [x] County, locality and category filters (locality options populate as locality records are added)
- [ ] Add explicit loading states and complete mobile/browser acceptance testing

## Phase 2 — seller
- [x] Email magic-link authentication, profile creation, account display and sign-out (user confirmed the email sign-in test)
- [x] Create and edit seller-owned drafts with server-side field validation
- [x] Upload up to six private listing photos (JPEG, PNG or WebP; 6 MiB each)
- [x] Remove and reorder draft photos; first photo becomes the primary image
- [x] Preview a listing before publication
- [x] Publish through the existing `publish_listing` database function
- [x] View and manage own listings; reserve, restore availability, mark sold or archive
- [x] Show expiry and reconfirm eligible listings through the existing 14-day database functions
- [ ] Run local typecheck, lint and production build on the completed seller branch
- [ ] Complete signed-in owner/non-owner photo and listing acceptance tests
- [ ] Complete mobile/browser acceptance testing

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
It works on a real mobile viewport, has loading/empty/error states, validates data on the server, respects RLS, has a basic test, and is documented only where a future contributor needs it. A checked implementation item is not a substitute for the outstanding real-device and owner/non-owner acceptance tests above.
