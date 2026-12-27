# BEFOREYOUGO

**Find it nearby. Check before you go.**

BEFOREYOUGO is a Kenya-first, location-aware second-hand marketplace. It helps people discover items around their campus, town and county before travelling to collect them. The first pilot focus is Kisii County; the product is designed to support all 47 counties.

## Project status

The foundation, email magic-link authentication, live guest browsing and first seller listing flow are implemented. Sellers can create and edit drafts, upload and reorder private listing photos, preview and publish items, and manage listing status and 14-day reconfirmation. See [docs/BUILD-PLAN.md](docs/BUILD-PLAN.md) for the remaining verification and product work.

The connected Supabase project already has its marketplace schema and security policies. Do not rerun the initial migration against the live project; see [docs/DATA-MODEL.md](docs/DATA-MODEL.md).

## Run locally

1. Install Node.js (current LTS) and npm.
2. Copy `.env.example` to `.env.local`.
3. Add the BEFOREYOUGO Supabase project URL and publishable key.
4. Install and run:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Documentation

- [Product](docs/PRODUCT.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Data model](docs/DATA-MODEL.md)
- [Security](docs/SECURITY.md)
- [Supabase setup](docs/SUPABASE-SETUP.md)
- [Build plan](docs/BUILD-PLAN.md)
- [Seller listing flow](docs/SELLER-FLOW.md)
- [Decisions](docs/DECISIONS.md)

## Important

Never commit `.env.local`, Supabase secret/service-role keys, or personal user data. See [docs/SECURITY.md](docs/SECURITY.md).
