# Events

The existing classic and versus layouts remain in place. Events adds a home entry,
navigation link, and separate `/events`, `/events/play`, `/awards`, and `/profile`
pages. Event attempts do not overwrite the classic saved game.

## Schedule and rules

- Daily: one shared seeded puzzle per UTC day; archive starts September 2026.
  Archive completions earn monthly crown progress but cannot repair attendance streaks.
- Weekly Sprint: Monday 00:00 UTC through the following Monday. Three puzzles
  unlock daily (Easy, Medium, Hard), with one scored attempt per puzzle.
- Puzzle Passport: 36 monthly puzzles reveal four original scenes. Completed
  scene badges remain in Awards after the month ends.
- Three mistakes end an attempt. Three hints maximum. Failed daily and collection
  puzzles may restart; weekly attempts and completed puzzles cannot restart.
- Score: difficulty base 100/200/350, speed bonus 50 within 5/10/15 minutes,
  zero-mistake bonus 40, minus 10 per mistake and 25 per hint. Minimum zero.
  Server wall-clock time continues while away. Ties use total elapsed time;
  exact ties share a rank. Only completion before the event deadline counts.

## Production setup

Set a real server-only `POSTGRES_URL` or `DATABASE_URL` in the deployment
environment. Never expose it through `NEXT_PUBLIC_` variables or commit it.
Set a separate random server-only `LEADERBOARD_SIGNING_SECRET` as well (the
service role key is used only as a fallback signing secret when present).
Placeholder values such as `[SENSITIVE]` cannot connect.

With the variable exported, apply the additive schema:

```sh
npm run db:events
```

Or, when a valid connection is saved in the ignored local production env file:

```sh
node --env-file=.env.production.local scripts/setup-events.mjs
```

This creates only the two event tables from `supabase/events.sql`, enables RLS,
and revokes direct access for Supabase `anon` and `authenticated` roles. The
server connection must have permission to create/access these tables. Do not
use the legacy seed/setup command to activate events.

Restart the app after setting configuration. Verify `/api/events`, start a daily
puzzle, make a move, reload, and confirm that it resumes before opening events
to live users. Live database setup and persistence have not yet been verified
because the available production connection values were placeholders.

For the legacy daily and versus leaderboards, run
`supabase/security-hardening.sql` once after `supabase/schema.sql`. It removes
public write policies and migrates daily entries to a server-issued browser
identity key. The API rejects client supplied scores and uses the service role
only on the server.

## Storage and limitations

An HttpOnly random player cookie identifies guest event progress. Its hash is
stored server-side. Clearing cookies loses access; account-based cross-device
recovery is not implemented. Classic/duel statistics still use existing device
storage. Scores and move validation run server-side; full solutions are omitted
from API responses. Player transactions serialize simultaneous writes and move
revisions reject stale tabs. This does not claim protection against automated
Sudoku solvers or multiple guest identities.

Without a valid database URL, the app uses clearly labelled preview storage.
Development writes `.next/event-preview/progress.json`; production writes to its
runtime temporary directory. This keeps the feature usable while configuration
is incomplete, but data can reset when a server restarts or a deployment scales,
and it is excluded from live rankings. There are no seeded leaderboard entries.

## Verification

```sh
npm run test:events
npx tsc --noEmit
npx eslint src/components/events src/lib/events src/app/events src/app/awards src/app/profile src/app/api/events
npm run build
```

The event tests cover dates, unlocking, deterministic boards, invalid moves,
mistakes, scoring, hints, expiry, attendance, duplicate starts, stale revisions,
and guest isolation in preview storage. Browser checks additionally verified
desktop and 390px mobile pages, no horizontal overflow, and hint/save/resume.
PostgreSQL integration remains pending real credentials.

Killer Sudoku and Storybook modes are outside this release.
