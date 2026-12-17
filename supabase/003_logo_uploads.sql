-- Applied to Supabase project avca-booth (tyrsqusxjgqfqelrrmqg) as migration "logo_uploads" (Zay approved, Dec 17).
-- Lets the public key add PNG files under avca/logos/ so take-home links can show an uploaded logo.
-- It cannot read, list, overwrite or delete anything, and it cannot write outside logos/.
create policy "anon can add logos" on storage.objects for insert to anon
  with check (
    bucket_id = 'avca'
    and (storage.foldername(name))[1] = 'logos'
    and name ~ '^logos/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.png$'
  );
-- Rollback: drop policy "anon can add logos" on storage.objects;
