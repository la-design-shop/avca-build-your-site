# Build Your Club Site

The Design Shop's "create your own club site" customizer for the LeagueApps booth at the AVCA Convention.

- Live: https://avca-build-your-site.vercel.app
- Settings: https://avca-build-your-site.vercel.app/settings (passcode)
- Kiosk: https://avca-build-your-site.vercel.app/?mode=booth (phones always get the phone flow). Only this link goes
  fullscreen and resets itself; on a laptop the plain link is a normal page.

## Deploying

Every push to `main` deploys to production on Vercel (project `avca-build-your-site`, team `leagueapps-design-shop`).
The site is prebuilt: Vercel serves `dist/` as is (see `vercel.json`), so build and commit before pushing:

```bash
npm test
bash build.sh                  # dist/ for the live site
TARGET=artifact bash build.sh  # dist-artifact/ for the claude.ai test build (not committed)
git add -A && git commit -m "..." && git push origin HEAD:main
```

To undo a bad release, use Instant Rollback on the previous deployment in the Vercel dashboard.

## Data

Supabase project `avca-booth` (`tyrsqusxjgqfqelrrmqg`). The public key can only insert; nothing is readable through the API.

- `public.leads`: booth and phone leads. Copied hourly into the Google Sheet "AVCA 2026 Booth Leads" by a scheduled task.
- `public.client_errors`: uncaught errors and iPhone tab crash-reloads from visitors' devices. Check this first when something breaks.

Migrations live in `supabase/`.

## Kiosk behavior

- First tap goes fullscreen; F toggles it; the pointer hides when idle.
- Abandoned builds reset to the start screen after 60 s (3 min on the finished site).
- An uncaught error resets to the start screen; repeated errors reload the page.
- The page reloads itself after an hour, only while idle on the start screen.

## Kiosk memory and self-reporting

The booth kiosk has little graphics memory, so the kiosk build keeps its footprint small:
- The start screen shows still images, with at most two loaded at once, and the builder isn't drawn under it.
- After each visitor, once the start screen has been quiet for 20 seconds, the page reloads to free everything.
  It reloads only after confirming the site is reachable, so bad Wi-Fi can't strand it on an error page.
- It reports to `public.client_errors`: `health` (RAM, cores, graphics chip, screen; at most every 30 minutes),
  `jank` (a step where the screen froze 3+ times in 30 seconds), `memory` (page memory over 70%), plus errors.

Check it:
`select created_at, kind, step, message from public.client_errors where mode = 'booth' order by created_at desc limit 30;`

## Share links

Finished sites are shared as `https://la-clubsites.vercel.app/<club-name>-<4 characters>` (`src/links.js`, `supabase/009_short_links.sql`).
The table is closed: the API can make a link or open one, never list them. If the database can't answer in 3 seconds the app
hands out the long `view.html#d=...` link instead, which holds the whole design. Both kinds keep working.
To move to a nicer domain, add it to the Vercel project and change `SHORT_HOST` in `src/config.js`; old links still open.

## Link types and numbers

`?for=sales`, `?for=event` or `?for=marketing` (optional `&campaign=spring-email`) says what a link is for (`src/source.js`). Sales links
never ask for contact details, event and marketing links always do, and a plain link follows the settings page. `?mode=booth` counts as an
event. The type and campaign are saved on each lead; an event's leads carry the event name from settings.

Counts (`supabase/010_link_types_and_counts.sql`, `src/counts.js`): sites built, short links opened and leads, shown on the settings page
through `admin_counts(passcode)`. Anyone can add to the counters, nobody can read them without the passcode, and they hold no personal data.
"Open my site" adds `?own=1` so the maker's own look isn't counted.

"Talk to us" on a finished site emails `TALK_EMAIL` (`src/config.js`). The picture shown when a link is pasted somewhere is
`assets/share/preview.jpg`, made by `tools/share_preview.py`.

## Settings page

`/settings` edits one row, `public.app_settings` (`supabase/008_app_settings.sql`): sports offered and which shows first, sport
picker, contact form, sheet copy, follow-up email, event name. Anyone can read the row; saving needs the passcode.

- Shortcut: once someone signs in on a device, a gear shows on the builder's start screen there (never on the kiosk link).
  On the kiosk, hold the logo for two seconds, then "Open the settings page". Signing in lasts until the tab closes.
- The app reads it before starting (`src/settings.js`), waits 1.5 s at most, then uses the device's last copy or the defaults.
  A kiosk on its start screen checks every minute and reloads when something changed.
- The hourly lead task reads the same row. Turning email on sets `email_since`, so people who signed up while it was off
  are never emailed.
- Forgotten passcode: put a new one-time setup code in the database (the SQL is in `008_app_settings.sql`), then open
  `/settings#setup=<code>` and choose a new one.

## Sports and the admin panel

- Everything that changes per sport (words, photos, sample clubs, crest art) is in `src/sports.js`.
- Which sport a screen shows: `?sport=hockey` in the link, then what an admin set on that device, then the settings page.
  People can still switch it on the start screen and in step 1 (if the picker is on), except on a kiosk an admin has set.
- Admin panel: hold the LeagueApps logo on the kiosk's start screen for two seconds, or open any link with `?admin=1`.
  It sets the sport for that device, or resets it. It holds no visitor data and has no password.
- To add a sport: add an entry in `src/sports.js`, allow it in the two checks on `app_settings`, add 13 photos in
  `upload/photos`, build and serve `dist`, run `python3 tools/capture_attract.py http://localhost:8793 <sport>`, then build again.
- Photos: Adobe Stock and Unsplash files from the LeagueApps Stock Library (`tools/crop_photos.py`, `tools/crop_hockey.py`).
