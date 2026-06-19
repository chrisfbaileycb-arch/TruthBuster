-- Private storage bucket for uploaded/forwarded source documents. Each user can
-- only read/write objects under a folder named after their own user id.

insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

drop policy if exists documents_storage_owner_read on storage.objects;
create policy documents_storage_owner_read on storage.objects
  for select using (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists documents_storage_owner_write on storage.objects;
create policy documents_storage_owner_write on storage.objects
  for insert with check (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists documents_storage_owner_delete on storage.objects;
create policy documents_storage_owner_delete on storage.objects
  for delete using (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
