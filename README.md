# Build Your Club Site (AVCA 2026 booth)

The Design Shop's "create your own club site" customizer for the LeagueApps booth at the AVCA Convention.

- Live: https://avca-build-your-site.vercel.app
- Kiosk: https://avca-build-your-site.vercel.app/?mode=booth (phones always get the phone flow)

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

## Sports and the admin panel

- Everything that changes per sport (words, photos, sample clubs, crest art) is in `src/sports.js`.
- Direct links: `?sport=hockey`, `?mode=booth&sport=hockey`. No sport in the link means the one last set on that device, or volleyball.
- Admin panel: hold the LeagueApps logo on the kiosk's start screen for two seconds, or open any link with `?admin=1`.
  It switches the sport for that device, or resets it. It holds no visitor data and has no password.
- To add a sport: add an entry in `src/sports.js`, 13 photos in `upload/photos`, build and serve `dist`,
  run `python3 tools/capture_attract.py http://localhost:8793 <sport>`, then build again and run the tests.
- Hockey photos: Adobe Stock and Unsplash files from the LeagueApps Stock Library (`tools/crop_hockey.py`).
