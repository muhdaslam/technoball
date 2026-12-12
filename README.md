# TRACE Technoball 7.0 — live scores

One-day tournament app for **TRACE Technoball 7.0** · Salah Al Deen Grounds, Al Mamzar · Sun 13 Dec 2026.

| Screen | URL | Who |
|---|---|---|
| Public board (phones) | `/` | Everyone: Live · Fixtures · Tables · Knockouts · Sponsors |
| TV board (1920×1080, scales to any screen) | `/dashboard` | Big screen at the venue. `?theme=light` for daylight, `?rotate=20` seconds per page |
| Live scores (1920×1080) | `/live` | One live match full screen, switching grounds every 20 s. `?every=30` to change, `?theme=light` |
| Match control | `/admin` | Ground admins: run the clock, goals, cards, results |

Every change made in match control reaches all open screens within about a second (Server-Sent Events). Tables, tie-breakers, qualification and the knockout brackets fill in automatically.

## Run it

```bash
npm install          # React + Vite (build-time only; the server has no dependencies)
npm run build        # builds the React app into dist/
npm start            # http://localhost:3000 — serves dist/ and the API
```

Development with hot reload: `npm run dev` runs Vite on http://localhost:5173, with the API server on port 3070 behind Vite's proxy.

| Env var | Default | |
|---|---|---|
| `PORT` | `3000` | |
| `DATA_DIR` | `./data` | Where `technoball.db` and hourly backups live. **Must be on persistent storage when hosted.** |
| `ADMIN_PASSWORD` | `technoball` | Shared organiser password. You can also change it in /admin → Settings. |

## Project structure

```
server/                    Node API + live push (no dependencies)
  server.js                HTTP, SSE stream, auth, match commands, serves dist/
  tournament.js            fixtures, groups, standings, tie-breakers, bracket resolution
  db.js                    SQLite schema and persistence
client/                    React 19 + Vite
  index.html
  public/assets/           logos and sponsor artwork
  src/
    main.jsx               picks the app for /, /dashboard, /live or /admin (each lazy-loaded)
    lib/                   pure helpers: format, clock, selectors, constants, api
    store/                 shared state via useSyncExternalStore: live (SSE), clock (1 s tick), theme
    hooks/                 useHashRoute, useStageScale, useInterval
    components/
      ui/                  Card, Button, IconButton, ChipGroup, RadioPills, Stepper, StatusPill,
                           Notice, Field, Sheet, Toast, ConnectionBanner, ThemeToggle, Icons
      match/               LiveMatchCard, FixtureRow, KnockoutCard, MatchTimeline,
                           MatchClock / ClockBar / MatchStatus, TeamName, CardPips, BigScore
      tables/              StandingsTable, GroupTable, QualifyLegend
      brand/               LogoTile, LogoRow, Wordmark, sponsor images
    pages/
      public/              PublicPage, BottomNav, MatchSheet, tabs/{Live,Fixtures,Tables,Knockouts,Sponsors}Tab
      tv/                  TvPage, TvHeader, TvFooter, GroundPanel, UpNext, boards/{Groups,Knockouts,Others}Board
      admin/               AdminPage, session (context), useMatchAction, AdminHeader,
                           screens/{Login,Courts,MatchControl,EditResult,Settings}Screen
    styles/                global.css (tokens + shared components), public.css, tv.css, admin.css
```

How the pieces fit:

- **One live connection.** `store/live.js` opens a single SSE stream. Any component calls `useLive()` to get `{ data, byId, connected }`.
- **Clocks tick by themselves.** Only `<MatchClock>`, `<ClockBar>` and the wall clock subscribe to the 1-second ticker, so the rest of the page doesn't re-render every second. Times are corrected to the server's clock.
- **The server owns the rules.** Tables, tie-breakers and bracket slots arrive already calculated. The client only formats and selects them (`lib/selectors.js`).
- **The same components are reused across screens.** For example, `LiveMatchCard` is the public live card, the TV ground panel (`size="lg"`) and the admin courts card (custom `footer`). `KnockoutCard` serves both the Knockouts tab and the TV bracket (`variant="mini"`).

## Match day

1. Each ground admin opens `/admin` on a phone and signs in with **their name** (e.g. `G1 · Arun`) and the shared password. Every score is tagged with that name.
2. Pick the ground, tap the match, then **Start match** → **End 1st half** → **Start 2nd half** → **Finish match**. If a knockout match is level, finishing asks for the penalty score.
3. Corrections: use the pencil (Edit result). Walkovers (3 pts, 2–0), void matches and upheld appeals go there too.
4. If teams are level on every tie-breaker, record the toss in **Settings → Group order after a toss**.
5. At the end of the day, download **Settings → Backups → Database (.db)**.

## Rules built in (from the Rules & Regulations PDF)

- Win 3, draw 1, loss 0. Tie-breakers: goal difference, goals scored, head-to-head, discipline (yellow 1, two yellows 3, direct red 4), then toss.
- Match length: 2×7 min (1 min break) for groups, pre-QF, QF and Plate; 2×9 min (2 min break) for Classic and Masters semi-finals and finals.
- Classic: top 2 of each group go to the pre-quarter finals and 3rd place goes to the Plate. Masters and Ladies: top 2 go to the semi-finals. Kids: the three group winners play a final group.

**Assumptions to check:** the schedule gives Ladies & Kids only a window (Ground 3, 6:10–8:30 PM). The app lists their group games as LA1–3, LB1–3, KA1–3, KB1–3 and KC1–3, then LSF1/LSF2 (LA winner v LB runner-up, LB winner v LA runner-up), the Kids final group KF1–3, and the Ladies final LF. They can be started in any order. Their length is assumed to be 2×7. Edit `server/tournament.js` to change any of this.

## Database

SQLite file `DATA_DIR/technoball.db` (Node's built-in `node:sqlite`, WAL mode). Every admin action is one transaction.

```
grounds(id PK, name)
groups(id PK, name, category, color)
group_teams(group_id → groups, seed, team_ref)            PK(group_id, seed)
fixtures(id PK, ord, category, stage, group_id → groups, ground_id → grounds,
         kickoff, team_a_ref, team_b_ref, knockout, half_minutes, break_minutes)
match_state(match_id PK → fixtures, status, phase, period_start,
            score_a, score_b, pens_a, pens_b, walkover_side,
            yellow_a, second_yellow_a, red_a, yellow_b, second_yellow_b, red_b,
            notes, updated_at, updated_by)
match_events(id PK, match_id → fixtures, seq, kind, side, what, clock, ts, created_by)
group_order(group_id PK → groups, team_order JSON, set_by, set_at)
audit_log(id PK, ts, user, match_id, action, payload JSON)  -- append-only
settings(key PK, value JSON)                                -- scrypt password hash
sessions(token_hash PK, user, expires_at)
```

- **Reference tables** (`grounds`, `groups`, `group_teams`, `fixtures`) are reloaded from `server/tournament.js` on every start. Live data is kept.
- **Team refs** are either a team name or a slot: `@AW` (Group A winner), `@BR` (runner-up), `@CP` (3rd → Plate), `@W:PQ1` (winner of PQ1). Standings and slots are calculated from `match_state`, never stored, so a corrected score flows through the tables and the bracket automatically.
- **`audit_log`** records every command with who sent it and when. Use it for appeals, which must be raised within 15 minutes of a match.
- Backups: hourly snapshot to `DATA_DIR/backups/technoball-HHh.db`, plus downloads from Settings.

Querying after the event:

```bash
sqlite3 data/technoball.db "SELECT f.id, f.team_a_ref, s.score_a, s.score_b, f.team_b_ref, s.status FROM fixtures f JOIN match_state s ON s.match_id=f.id ORDER BY f.ord;"
```

## Hosting (one day, data kept)

Run **exactly one instance** with `DATA_DIR` on a persistent volume. Live state is held in memory and in the SQLite file. Don't use serverless hosts (Vercel, Netlify functions): they can't keep live connections open or write to disk.

**Recommended: Railway.** Deploy from GitHub using the included Dockerfile, which builds the React app and runs the server. Add a Volume mounted at `/data` and set `ADMIN_PASSWORD`. You get HTTPS and a public URL, and the app doesn't sleep. Remove the service after the event.

Alternatives:
- **Fly.io**: `fly launch` (uses the Dockerfile), then `fly volumes create data --size 1` and mount it at `/data`. Keep it at one machine.
- **Render**: a paid instance plus a persistent disk at `/data`. The free tier sleeps when idle and has no disk, so data would be lost.
- **Backup plan: a laptop at the venue** running `npm start` behind `cloudflared tunnel --url http://localhost:3000`. Free, but it relies on venue internet and the laptop staying awake.

Do a full dry run on the hosted URL the day before: sign in from 3 phones, run a match, and watch `/` and `/dashboard` update. Then reset the test data by deleting `technoball.db` (or the volume) before the morning.
