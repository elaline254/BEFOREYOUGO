# BEFOREYOUGO

**Find it nearby. Check before you go.**

BEFOREYOUGO is a Kenya-first, location-aware second-hand marketplace. It helps people discover items around their campus, town and county before travelling to collect them. The first pilot focus is Kisii County; the product is designed to support all 47 counties.

## Project status

Project foundation is initialized. It includes a minimal Next.js app shell and concise product/technical documentation. The connected Supabase project already has its initial marketplace schema and migrations; see [docs/DATA-MODEL.md](docs/DATA-MODEL.md).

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
- [Decisions](docs/DECISIONS.md)

## Important

Never commit `.env.local`, Supabase secret/service-role keys, or personal user data. See [docs/SECURITY.md](docs/SECURITY.md).
