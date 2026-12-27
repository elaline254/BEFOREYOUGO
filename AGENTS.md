# Working rules for BEFOREYOUGO

- Read `docs/README.md` first, then the relevant document before changing product behaviour.
- The documents distinguish confirmed decisions from proposals. Do not silently promote a proposal to a confirmed rule.
- Keep the product mobile-first and usable on affordable Android devices and slower connections.
- Keep guest browsing public. Require an account for messaging, saving favourites and publishing listings.
- A user's profile location and a listing's item location are different fields. Search and distance use the item location.
- Never expose a precise pickup address, private coordinates, phone number or message to public visitors.
- Enforce ownership and permissions on the server and in Supabase Row Level Security (RLS); hiding a button is not authorization.
- Do not put Supabase service-role keys or other secrets in client code or `NEXT_PUBLIC_*` variables.
- Do not build payment holding, escrow, delivery, AI recommendations or complex monetization into the MVP.
- Add or update tests when changing business rules. Keep database changes in versioned migrations.
- Prefer the smallest understandable implementation. Avoid microservices and unnecessary dependencies.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
