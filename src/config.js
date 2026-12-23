// Public by design: the publishable key can only insert leads (RLS + grants in supabase/001_leads.sql).
export const SUPABASE_URL = 'https://tyrsqusxjgqfqelrrmqg.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_FHJLX1yCZNDC1uaymHDQEQ_UXb_2VRt';
// Photos ship beside the page (photos/*.webp) in both builds.
// Uploaded logos are stored in the public avca bucket (supabase/003_logo_uploads.sql) so take-home links show them.
export const LOGO_PUBLIC = true;
export const ASSET_BASE = '.';
export const TALK_EMAIL = 'events@leagueapps.com'; // "Talk to us" on a finished site
// The address we share: the builder, settings and finished sites. The first one (avca-build-your-site) serves the same thing and keeps working.
export const SHORT_HOST = 'https://la-clubsites.vercel.app';
