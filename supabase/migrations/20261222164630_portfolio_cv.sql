insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-cv', 'portfolio-cv', true, 5242880, array['application/pdf']);

create policy "Read published CV metadata" on storage.objects
for select to anon, authenticated
using (bucket_id = 'portfolio-cv' and name = 'cv.pdf');

create policy "Admin publish CV" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'portfolio-cv' and name = 'cv.pdf'
  and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin')
);

create policy "Admin replace CV" on storage.objects
for update to authenticated
using (
  bucket_id = 'portfolio-cv' and name = 'cv.pdf'
  and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin')
)
with check (
  bucket_id = 'portfolio-cv' and name = 'cv.pdf'
  and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin')
);

