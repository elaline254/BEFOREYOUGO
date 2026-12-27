# Architecture

## Initial shape
A modular monolith: one Next.js application with clear feature boundaries and Supabase as the managed backend. Do not introduce microservices for the MVP.

## Stack
- Next.js App Router + TypeScript
- Tailwind CSS
- Supabase: Postgres, Auth, Storage; Realtime only when a concrete feature needs it
- Vercel deployment
- Progressive Web App first; consider Capacitor for Android after the web MVP proves useful

## Suggested feature boundaries
- auth
- profiles
- listings
- discovery
- favourites
- messaging (later MVP phase)
- moderation (later MVP phase)
- admin

Keep UI components separate from database access and business rules. Validate inputs on the server as well as in the browser.

## Geography
County is required for a profile; locality is optional. A listing stores its own item county and optional locality. Device location is optional and requested only when it improves a user-initiated feature. Never expose exact pickup coordinates in public listing responses. Start with county/locality filtering; add approximate distance only when coordinates are available and useful. PostGIS can wait.

## Environments
Use separate local, staging and production configuration where practical. Never commit secrets. Keep schema changes in version-controlled Supabase migrations and verify them against the connected project before deployment.
