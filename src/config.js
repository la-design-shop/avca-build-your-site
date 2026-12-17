// Public by design: the publishable key can only insert leads (RLS + grants in supabase/001_leads.sql).
export const SUPABASE_URL = 'https://tyrsqusxjgqfqelrrmqg.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_FHJLX1yCZNDC1uaymHDQEQ_UXb_2VRt';
// Photos are served from a public Supabase Storage bucket.
// Uploaded logos ride along on take-home links only once the storage policy in supabase/003_logo_uploads.sql is applied.
export const LOGO_PUBLIC = false;
export const ASSET_BASE = 'https://tyrsqusxjgqfqelrrmqg.supabase.co/storage/v1/object/public/avca';
