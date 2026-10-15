# Security hardening

The legacy daily leaderboard previously trusted browser supplied scores,
times, mistakes, usernames, and dates. The API now applies origin checks, body
limits, rate limits, date/name/numeric validation, a server-issued HttpOnly
attempt token, deterministic solution verification, and server elapsed time.
The submitted score is recomputed; the client score is ignored. A completed
board is required before a daily result can be stored.

The versus result endpoint now requires valid bounded player payloads, validates
the winner, rejects duplicate player IDs, checks origin and rate limits, and
returns failure when a database write fails. It uses the service role only on
the server and never falls back to the public anon key for writes. A unique room
constraint should be applied to prevent exact replay of a recorded match. Rated
versus result writes fail closed in production until a server-authoritative
match session validates every move; this prevents a client from creating ELO
while that stronger protocol is being built.

Run `supabase/security-hardening.sql` against the existing database once. It
migrates daily rows to a server-issued player key and removes public write
policies. The fresh schema also has bounded score, time, mistake, hint, and
match fields. Public clients retain read-only leaderboard access.

Set these server-only deployment variables:

- `POSTGRES_URL` or `DATABASE_URL` for event storage
- `SUPABASE_SERVICE_ROLE_KEY` for trusted legacy leaderboard/versus writes
- `LEADERBOARD_SIGNING_SECRET` as a long random secret for daily attempt tokens

Do not put any of these in `NEXT_PUBLIC_` variables. Rotate a credential if it
has ever been exposed in logs, source, browser code, or chat. Existing forged
rows need an owner-reviewed database cleanup after the migration; the migration
does not silently delete history.

The versus game still uses client realtime messages for display and is not a
fully server-authoritative competitive protocol. The hardened result endpoint
blocks the original direct score/ELO abuse, but rated 1v1 competition needs a
server match session and server-validated moves before it can claim strong
anti-cheat protection.
