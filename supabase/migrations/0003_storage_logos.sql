-- 0003_storage_logos.sql
-- Public-read logos bucket with company-scoped write policies (upsert requires INSERT + SELECT + UPDATE)

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'logos',
  'logos',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/svg+xml']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Logos public read" on storage.objects;
create policy "Logos public read"
  on storage.objects
  for select
  to public
  using (bucket_id = 'logos');

drop policy if exists "Logos member insert" on storage.objects;
create policy "Logos member insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
    and (select private.is_company_member(((storage.foldername(name))[1])::uuid))
  );

drop policy if exists "Logos member update" on storage.objects;
create policy "Logos member update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
    and (select private.is_company_member(((storage.foldername(name))[1])::uuid))
  )
  with check (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
    and (select private.is_company_member(((storage.foldername(name))[1])::uuid))
  );

drop policy if exists "Logos member delete" on storage.objects;
create policy "Logos member delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
    and (select private.is_company_member(((storage.foldername(name))[1])::uuid))
  );
