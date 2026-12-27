# BEFOREYOUGO project notes

These documents are intentionally practical, not a full enterprise specification. Read only what you need for the task in front of you and update the docs when a meaningful decision changes.

| Document | Use it for |
|---|---|
| [Product](./PRODUCT.md) | What we are building, who it serves and what belongs in the MVP |
| [Architecture](./ARCHITECTURE.md) | Stack, application shape and platform direction |
| [Data model](./DATA-MODEL.md) | Main entities, relationships and business rules |
| [Security and privacy](./SECURITY.md) | Non-negotiable safety and data-handling rules |
| [Build plan](./BUILD-PLAN.md) | What to implement next and when a milestone is ready |
| [Decision log](./DECISIONS.md) | Confirmed, proposed and deferred choices |
| [Authentication](./AUTHENTICATION.md) | Current account flow and Supabase configuration |

## Status labels

- **Confirmed:** explicitly agreed and treated as the current product direction.
- **Proposed:** a recommended implementation choice that can still change.
- **Needs validation:** test with users, technical proof or qualified advice is still needed.
- **Deferred:** deliberately excluded from the current build.

## Working rule

Prefer a small working product over more documentation. Keep this folder current when a decision changes, a security rule is introduced, or a build milestone changes. Do not create a new document for every small task.

Last initialised: 26 December 2026.

