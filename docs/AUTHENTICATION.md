# Authentication and account setup

## Current implementation

- Supabase Auth email magic links (passwordless).
- Registration asks for display name and county; Kisii is preselected for convenience, not forced.
- Login does not collect profile information again.
- A database trigger creates a profile for a new authenticated user.
- The profile stores public display name and county only. Do not put phone numbers, email addresses or precise addresses in the public profile table.
- Guest browsing remains public. Sign-in is required for account actions such as saving, messaging and selling; the latter features are not wired up yet.

## Configure

Follow [`../supabase/README.md`](../supabase/README.md) to create a development Supabase project, apply the initial migration, configure the callback URL and add local environment variables.

## Important distinction

Email magic links are the first working development implementation, not a permanent decision that phone OTP will never be offered. Revisit phone verification after the first end-to-end account flow works and before deciding what verification the Kisii pilot requires.

## Before production

- Configure a reliable transactional email sender and branded templates.
- Add rate limits and abuse monitoring for sign-in requests.
- Add a session-refresh proxy/middleware flow appropriate to the pinned Next.js version if protected server-rendered routes need it.
- Test expired, reused and malformed links.
- Add account deletion/export and retention workflows.
- Review Supabase Auth settings and RLS policies with separate anonymous and authenticated test accounts.
