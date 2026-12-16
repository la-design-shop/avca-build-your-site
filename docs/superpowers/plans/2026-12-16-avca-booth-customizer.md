# AVCA Booth Customizer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A public web app where a club director builds a branded homepage in about 60 seconds, from five real Design Shop layouts, then leaves a lead. It runs on the booth laptop/TV and on visitors' phones.

**Architecture:** A static site with no build step: plain HTML, CSS and ES modules, deployed to Vercel. All logic lives in small pure modules (state, share link, color, crest, templates, leads) that are unit-tested with Vitest under jsdom. Leads go to a Supabase table through its REST endpoint, using the public anon key with an insert-only RLS policy. A localStorage queue covers offline periods.

**Tech Stack:** HTML/CSS/vanilla JS (ES modules), Vitest + jsdom, Supabase (Postgres + PostgREST), Vercel static hosting, and a vendored `qrcode-generator` for QR codes.

**Spec:** `docs/superpowers/specs/2026-12-16-avca-booth-customizer-design.md`

## Global Constraints

- Booth opens Thu Dec 17, 2026. A working link must be ready on Zay's laptop and phone before he flies on Wed Dec 16.
- Homepage styles are exactly five, from the Figma file `lt0PwXAs3Wx18B1cW6zqwV` (SHOWCASE, page "Design Samples"):
  - Nevada: node `42:417`, frame "Home Page"
  - Bolts: node `1:1872`, frame "HOME MOCKUP"
  - Fountain City: node `42:2`
  - TPH Academy: node `1:1602`, frame "ACADEMY"
  - TNBA: node `1:609`
- The Figma file has no prototype or motion data, so motion is built in code from the layouts: hero entrances, scroll reveals, stat count-ups, tickers, and hover/tap states. All of it is disabled under `prefers-reduced-motion`.
- Previews use LeagueApps-approved photos (`find_photos` from the LeagueApps marketing content connector), never the partner photos in the Figma file. Those show other clubs' athletes and logos.
- Shell brand: LeagueApps tokens, logo and fonts come from the LeagueApps marketing content connector. Lexend Deca is the shell font.
- No em dashes in any user-facing copy.
- Every user-entered string is escaped before it reaches HTML or SVG.
- Booth layout targets 1920×1080. The phone layout targets 390×844. Tap targets are at least 56px.
- Vercel team `leagueapps-design-shop`. Supabase org "LeagueApps Design Shop".

## Review Focus

1. Long club names ("Southern California Volleyball Club Elite 18s"): every template and the crest stay intact. Headlines wrap or scale, and the crest uses initials.
2. HTML in the club name (`<img onerror>`): it renders as text in the builder, the reveal and the shared link.
3. Very light or very dark club colors (white, yellow, black): text on those colors stays readable (contrast of at least 4.5:1).
4. Double-tap on Submit, or wifi dropping mid-submit: exactly one row per lead, dedupe on `client_id`, and the queue keeps it until the server accepts it.
5. Tampered or truncated share link: the viewer shows a friendly "Build your own" fallback and doesn't break.

---

### Task 1: Project scaffold, design state and share link

**Files:**
- Create: `package.json`, `vitest.config.js`, `.gitignore`, `src/state.js`, `src/share.js`
- Test: `tests/state.test.js`, `tests/share.test.js`

**Interfaces:**
- Produces:
  - `DEFAULT_DESIGN`, shaped as `{style:'nevada', name:'', est:'', sport:'volleyball', primary:'#0B3D91', secondary:'#F5B700', crest:0}`. `est` is the optional "Est." year or tagline (the PiD moment), up to 24 characters.
  - `STYLES = ['nevada','bolts','fountain','tph','tnba']`
  - `SPORTS = ['volleyball','basketball','soccer','baseball','lacrosse','football']`
  - `normalizeDesign(obj) -> Design`: clamps unknown values to defaults, trims the name to 48 characters and `est` to 24, and requires 6-digit hex colors
  - `encodeDesign(design) -> string`: URL-safe base64 of compact JSON
  - `decodeDesign(str) -> Design | null`

- [ ] Step 1: Write failing tests:
  - `encodeDesign` round-trips through `decodeDesign` for a full design
  - `decodeDesign('garbage')` and `decodeDesign('')` return `null`
  - `normalizeDesign({style:'x', primary:'red'})` falls back to defaults
  - Names longer than 48 characters are trimmed
- [ ] Step 2: Run `npx vitest run`. Expected: FAIL.
- [ ] Step 3: Implement `src/state.js` and `src/share.js`. `decodeDesign` catches every parse error and passes the result through `normalizeDesign`.
- [ ] Step 4: Run `npx vitest run`. Expected: PASS.
- [ ] Step 5: Commit: `scaffold, design state, share link`.

### Task 2: Color and crest

**Files:**
- Create: `src/color.js`, `src/crest.js`, `src/escape.js`
- Test: `tests/color.test.js`, `tests/crest.test.js`

**Interfaces:**
- Produces:
  - `esc(str) -> string`: escapes `& < > " '`
  - `contrast(hexA, hexB) -> number`: WCAG contrast ratio
  - `onColor(hex) -> '#FFFFFF' | '#0B0B0F'`: whichever has the higher contrast
  - `shade(hex, amount:-1..1) -> hex`
  - `cssVars(design) -> string`: sets `--c1`, `--c2`, `--on1`, `--on2`, `--c1-dark`
  - `initials(name) -> string`: 1 to 3 letters, ignoring "of", "the" and "club"
  - `crestSVG(design, variant:0|1|2) -> string`: the three variants are shield, roundel and badge. Each shows the initials and a sport glyph.
  - `PALETTES`: 12 curated two-color club palettes, `{id, label, primary, secondary}`. A "Custom" option for a typed hex code sits behind them.

- [ ] Step 1: Write failing tests:
  - `onColor('#FFFFFF') === '#0B0B0F'` and `onColor('#0B3D91') === '#FFFFFF'`
  - `contrast(onColor(c), c) >= 4.5` for `['#FFFF00','#FFFFFF','#000000','#7F7F7F','#00FF00']`
  - `initials('Southern California Volleyball Club Elite')` has length at most 3
  - `crestSVG({name:'<img onerror=x>'},0)` contains no `<img`
  - Each variant returns a string starting with `<svg`
  - Every palette in `PALETTES` passes `contrast(onColor(primary), primary) >= 4.5`
- [ ] Step 2: Run the tests. Expected: FAIL.
- [ ] Step 3: Implement. Sport glyphs are simple inline SVG paths defined in `crest.js`.
- [ ] Step 4: Run the tests. Expected: PASS.
- [ ] Step 5: Commit: `color utils and crest generator`.

### Task 3: Five homepage templates from the Figma Showcase

**Files:**
- Create: `src/templates/index.js`, `src/templates/nevada.js`, `src/templates/bolts.js`, `src/templates/fountain.js`, `src/templates/tph.js`, `src/templates/tnba.js`, `css/templates.css`, `assets/photos/*` (approved LeagueApps photos)
- Test: `tests/templates.test.js`

**Interfaces:**
- Consumes: `esc`, `crestSVG`, `cssVars`, `onColor` (Task 2); `STYLES` (Task 1)
- Produces:
  - `renderHome(design) -> string`: the full homepage HTML, using class `.tpl-<style>`
  - `TEMPLATE_META[style] -> {label, blurb}`: shown on the style picker cards
  - Every template marks its animated elements with `data-anim="rise|count|ticker|kenburns|slide"` for Task 4's motion engine

- [ ] Step 1: Reference capture. For each of the five nodes, take the hero and the first two or three sections from Figma (Chrome canvas zoom, or `download_assets` exports) and note the layout, type scale and section order. Then pull 6 to 8 photos with `find_photos` from the LeagueApps marketing content connector (youth volleyball, basketball and soccer, both action and team shots) into `assets/photos/`.
- [ ] Step 2: Write failing tests. For every style in `STYLES`:
  - `renderHome` contains the escaped club name and the crest SVG
  - It contains no raw `<script`
  - It contains `.tpl-<style>`
  - A 48-character name produces no element with inline `white-space:nowrap` on the headline
- [ ] Step 3: Run the tests. Expected: FAIL.
- [ ] Step 4: Implement the templates. Each one is the hero plus two to four sections true to its Figma frame:
  - **Nevada:** blue/white, photo hero with a centered title, a "Sports for All" grid, a stats band
  - **Bolts:** a fixed red left sidebar nav, a title hero, a "What's next" event strip, a "#KEEP…LOCAL" ticker
  - **Fountain City:** big centered wordmark over a photo, a program cards row, a partners strip
  - **TPH Academy:** navy, a "What will your impact be?" split hero, a stat counters block, alternating feature rows
  - **TNBA:** black, a condensed uppercase manifesto hero, a split ticker, a camps and programs grid

  All of them use the visitor's colors through CSS variables. Headlines use `clamp()` sizing.
- [ ] Step 5: Run the tests. Expected: PASS.
- [ ] Step 6: Visual check. Render each style at 1920×1080 and at 390×844 with a short name and a 48-character name, and look at the screenshots. Fix any overflow.
- [ ] Step 7: Commit: `five showcase homepage templates`.

### Task 4: Builder flow, motion and both layouts

**Files:**
- Create: `index.html`, `src/flow.js`, `src/app.js`, `src/motion.js`, `css/app.css`, `assets/brand/*` (LeagueApps logo and font files from the connector)
- Test: `tests/flow.test.js`

**Interfaces:**
- Consumes: Tasks 1 to 3
- Produces:
  - `STEPS = ['attract','style','name','colors','crest','sport','reveal','lead','done']`: Nike order, so visitors pick the "shoe" first and then make it theirs
  - `CAMERA[step] -> {zone, scale}`: the preview zooms to the part being edited (`name` to the hero, `crest` to the nav, `colors` to the full page, `sport` to the programs section). `focusPreview(zone)` animates a CSS transform over 420ms.
  - A Desktop / Phone toggle on the preview: the "rotate the shoe" moment
  - `createFlow(onChange) -> {state, step, next(), back(), set(patch), reset()}`. `next()` from `name` is blocked while the trimmed name is empty.
  - `getMode() -> 'booth' | 'phone'`: `?mode=booth` forces booth mode. Otherwise a viewport narrower than 700px means phone.
  - `animateIn(root)`: runs the `data-anim` effects with IntersectionObserver and does nothing under reduced motion

- [ ] Step 1: Write failing tests:
  - `next()` from `name` with an empty name stays on `name`
  - From `style`, `next()` moves to `name`, and `set({name:'A'})` followed by `next()` moves to `colors`
  - `reset()` returns to `attract` with `DEFAULT_DESIGN` and an empty lead
  - `back()` from `colors` returns to `name`; `CAMERA.name.zone === 'hero'`
- [ ] Step 2: Run the tests. Expected: FAIL.
- [ ] Step 3: Implement `flow.js`, `motion.js` and `app.js`:
  - **Booth layout:** controls on the left third and a live preview on the right two-thirds inside a desktop frame with a phone-frame inset
  - **Phone layout:** a full-width preview card with controls in a bottom sheet
  - **Step transitions:** a 280ms slide and fade
  - **Reveal:** the preview grows to full screen and replays `animateIn`
  - **Attract step:** cycles all five styles every 4 seconds, with a sample name and colors, and shows the "Build yours" call to action and the QR code (QR code from Task 6)
- [ ] Step 4: Run the tests. Expected: PASS.
- [ ] Step 5: Click through the full flow in a local static server at both viewports. Check that preview updates land within one frame of each pick.
- [ ] Step 6: Commit: `builder flow, motion, booth and phone layouts`.

### Task 5: Leads (Supabase table, RLS and offline queue)

**Files:**
- Create: `supabase/001_leads.sql`, `src/leads.js`, `src/config.js` (Supabase URL and anon key, both public by design)
- Modify: `src/app.js` (lead step form and submit)
- Test: `tests/leads.test.js`

**Interfaces:**
- Consumes: `encodeDesign` (Task 1)
- Produces:
  - `validateLead(l) -> {ok, errors}`. Name, club and email are required, and the email must match `/^[^@\s]+@[^@\s]+\.[^@\s]+$/`.
  - `submitLead(lead, design, mode) -> Promise<'sent'|'queued'|'spam'>`
  - `flushQueue() -> Promise<number>`: returns how many leads were sent
  - Queue key: `avca_lead_queue_v1`

- [ ] Step 1: Database. Use the Supabase project `avca-booth` in the "LeagueApps Design Shop" org. **Ask Zay before creating it if the cost check shows a charge.** If there is a charge, the fallback is restoring the paused `design-shop-qa` project. Apply the migration:
  - Table `leads(id uuid pk default gen_random_uuid(), client_id uuid unique not null, created_at timestamptz default now(), name text, club text, email text, platform text, wants_demo bool, mode text, design text, user_agent text)`
  - RLS enabled, with a policy granting insert to `anon` and no select policy
- [ ] Step 2: Write failing tests, with `fetch` mocked:
  - Invalid email gives `ok:false`
  - A non-empty honeypot field `website` returns `'spam'` and makes no fetch
  - A fetch rejection returns `'queued'` and leaves one item in the queue
  - A second submit with the same `client_id` while queued doesn't add a duplicate
  - `flushQueue` with fetch succeeding returns 1 and empties the queue
  - A 409 response counts as sent
- [ ] Step 3: Run the tests. Expected: FAIL.
- [ ] Step 4: Implement the POST to `/rest/v1/leads` with `Prefer: return=minimal`, the anon key headers and `on_conflict=client_id`. Call `flushQueue` on load, on `online`, and every 30 seconds. Disable the submit button while a submit is in flight.
- [ ] Step 5: Run the tests. Expected: PASS.
- [ ] Step 6: Live check. Insert one test lead through the real endpoint and confirm it with `execute_sql`. Confirm that an anon `GET /rest/v1/leads` returns `[]` or a 401. Then delete the test row.
- [ ] Step 7: Commit: `lead capture with insert-only RLS and offline queue`.

### Task 6: Share link, QR codes, viewer page and booth kiosk behavior

**Files:**
- Create: `view.html`, `src/view.js`, `src/kiosk.js`, `vendor/qrcode.js`
- Modify: `src/app.js`
- Test: `tests/kiosk.test.js`, `tests/view.test.js`

**Interfaces:**
- Consumes: `encodeDesign`/`decodeDesign` (Task 1), `renderHome` (Task 3), `createFlow().reset` (Task 4)
- Produces:
  - `shareUrl(design) -> string`: `${origin}/view.html#d=<encoded>`
  - `startIdleReset(flow, ms=60000) -> stop()`: booth mode only, resets on idle and is restarted by any pointer or key event
  - `renderView(hash) -> string`: shows the homepage plus a "Build your own" call to action, or the fallback for a bad hash

- [ ] Step 1: Write failing tests (fake timers):
  - Idle reset fires after 60s with no input, and doesn't fire if an input arrives at 59s
  - `renderView('#d=bad')` contains "Build your own" and no error text
  - `renderView` for a valid hash contains the escaped name
- [ ] Step 2: Run the tests. Expected: FAIL.
- [ ] Step 3: Implement:
  - The `done` step shows a QR code of `shareUrl` in booth mode, and an "Open my site" button plus a copy link in phone mode
  - The attract loop shows a QR code of the site root for phone mode
  - The idle reset also clears the lead form
- [ ] Step 4: Run the tests. Expected: PASS.
- [ ] Step 5: Commit: `share link viewer, QR codes, idle reset`.

### Task 7: Deploy and end-to-end check

**Files:**
- Create: `vercel.json` (clean URLs, no-cache headers on HTML)

- [ ] Step 1: Deploy to Vercel team `leagueapps-design-shop`, project `avca-build-your-site`.
- [ ] Step 2: End-to-end check in Chrome against the deployed URL:
  - At 1920×1080 (booth mode): the full flow with a long name and a white primary color, a lead submitted, its row confirmed in Supabase, and the viewer QR link opened
  - At 390×844 (phone mode): the same, with a short name and a dark color
  - With the network off in DevTools: a submit shows "saved, will send", and when the network comes back the row appears
- [ ] Step 3: Delete the test rows. Send Zay the booth URL (`/?mode=booth`), the phone QR URL, and how to export leads.
- [ ] Step 4: Commit: `deploy config`.
