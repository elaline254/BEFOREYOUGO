# Decisions

This is the short record of decisions that affect implementation. Update it when a decision changes.

| Decision | Current direction |
|---|---|
| Launch focus | Kisii County pilot; nationwide-capable product |
| Platform | Mobile-first web/PWA; Android wrapper later if justified |
| Browsing | Guests can browse without creating an account |
| Accounts | One account can buy and sell |
| Profile location | County required; locality optional |
| Item location | Stored per listing, independent of seller profile location |
| Device location | Optional; request only when useful |
| Exact pickup details | Private until buyer and seller agree |
| Distance | County/locality first; simple approximate distance later if useful |
| Payments | Off-platform for MVP; no escrow or custody of funds |
| Expiry | 14 days; seller reconfirmation required to remain discoverable |
| Architecture | Next.js modular monolith + Supabase |
| Brand | Modern/professional; deep green, amber accents, warm neutrals |

## Open implementation decisions
- Final sign-in method and provider configuration.
- Exact locality seed coverage for the Kisii pilot.
- Messaging delivery and notification approach.
- Production domain, analytics and support contact.
