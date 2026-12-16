# AVCA booth customizer: short design (v2)

**Date:** 2026-12-16 (v1 was 2026-12-14, built around an iPad. The iPad isn't coming.)
**For:** LeagueApps booth #1105, AVCA Convention, San Antonio, Dec 17 to 19, 2026
**Owner:** Zay (Design Shop)

## Intent
Draw club directors to the booth with a "build your own club site" experience, modeled on Nike By You. Every finished design should end in a lead and, ideally, a Site in a Day demo. The team goal for the show is 15 demos and 4+ wins.

## Goals
- A club site built in about 60 seconds, with a live preview that updates on every pick
- A reveal moment: their homepage full screen, in their name and colors, with real motion
- Lead capture: name, club, email, current registration platform, and a "book a demo" opt-in
- Their design goes home with them as a link that opens on any phone

## Non-goals
- Generating a real site, or feeding the Site in a Day intake
- Logo upload: they get a generated crest or monogram instead
- Replacing Zay's Site in a Day demo. This leads into it.

## Anti-goals
- Styles that the Design Shop doesn't actually ship
- A generic, AI-template look
- Losing a lead when the wifi drops
- The next visitor seeing the previous visitor's name or email

## Two modes, one app (Zay picked both)
1. **Booth mode:** Zay's laptop drives the booth TV (16:9). Visitors use the mouse or trackpad, or Zay drives while they call out picks. Touch-sized controls, so it also runs on a touchscreen or a borrowed iPad.
2. **Phone mode:** a QR code on the booth screen (shown during the attract loop and on the reveal) opens the same builder on the visitor's own phone. They build, see the reveal and submit the lead form from their phone.

Both modes run the same flow and save leads to the same table. Each lead records which mode it came from.

## Approaches (decided)
1. **Hosted web app on Vercel, leads in Supabase (picked).** It works on any device, including attendees' phones, has a real public link, and can hold leads when offline. Zay confirmed Vercel and Supabase are fine to use. They are the "leagueapps-design-shop" Vercel team and the "LeagueApps Design Shop" Supabase org.
2. Claude artifact on Zay's signed-in iPad. Dropped: there's no iPad, and attendees' phones can't save to an artifact.
3. A WordPress page on a Design Shop site. Dropped: Claude can't deploy to WP Engine, and that's too slow for the deadline.

## Styles and motion
- Homepage styles: 3 or 4 layouts modeled on real builds from the Design Shop Showcase (designshophq.wpenginepowered.com/showcase). Pull from the 19 volleyball home pages and the featured home pages, choosing layouts that look clearly different from each other. Skip Inspire CLE (an open refund request).
- Motion: carry over the Showcase's transitions and the animations those builds use (hero entrances, scroll reveals, hover and tap states), applied to the visitor's colors.
- Shell brand: LeagueApps tokens, logo and fonts from the LeagueApps marketing content connector, with Lexend Deca. Previews use the club's own colors.

## Flow
1. Attract loop: sample sites cycling, plus a "Scan to build on your phone" QR code.
2. Club name.
3. Sport: volleyball preselected.
4. Colors: swatches, or a typed hex code.
5. Crest: three generated options in their colors.
6. Homepage style.
7. Reveal: full-screen homepage with motion.
8. Lead form.
9. Their design link (a QR code in booth mode, or shown directly in phone mode), plus a "We'll follow up" message.
10. Booth mode only: auto-reset after about 60 seconds idle.

## Data
- Leads go into a Supabase table that the public can only insert into, never read.
- If a save fails, the lead waits in a queue on the device and retries.
- A honeypot field and light rate limiting stop spam.
- The design link encodes the design in the URL, so opening it needs no database read.
- Getting leads out: the Supabase dashboard, a CSV export, or Claude copies them into the AVCA 2026 tracker sheet on request.

## Constraints
- Deadline: the booth opens Thu Dec 17. Zay needs a working link on his laptop and his phone before he flies on Wed Dec 16.
- Prospect emails are stored in the Design Shop's Supabase. Zay accepted this.

## Left to the builder
Picking the exact Showcase builds, crest generation, motion details, copy.
