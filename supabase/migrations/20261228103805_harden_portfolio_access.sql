-- Upgrade the original portfolio schema. Run through the migration runner in one transaction.
-- Preserve data, administrator assignments, Realtime, CV policies and traffic history.
set local lock_timeout = '5s';

do $check$
begin
  if not exists (select 1 from public.profiles where role = 'admin')
     or (select count(*) from storage.buckets where id in ('profile-images','project-images','certificate-images','portfolio-cv')) <> 4 then
    raise exception 'Unexpected portfolio installation';
  end if;
end;
$check$;

-- No app policy depends on these old helper functions.
alter function public.is_admin() security invoker;
alter function public.is_admin() set search_path = '';
alter function public.update_updated_at_column() set search_path = '';
revoke execute on function public.is_admin(), public.update_updated_at_column() from public, anon, authenticated;

revoke all on public.profiles from public, anon, authenticated;
grant select on public.profiles to authenticated;
alter policy "User can read own profile" on public.profiles using (id = (select auth.uid()));

drop policy "Admin full access projects" on public.projects;
drop policy "Public Read Access Policy for Projects" on public.projects;
drop policy "Admin full access certificates" on public.certificates;
drop policy "Public Read Access Policy for Certificates" on public.certificates;
revoke all on public.projects, public.certificates from public, anon, authenticated;
grant select on public.projects, public.certificates to anon, authenticated;
grant insert, update, delete on public.projects, public.certificates to authenticated;
create policy "Read projects" on public.projects for select to anon, authenticated using (true);
create policy "Read certificates" on public.certificates for select to anon, authenticated using (true);
create policy "Manage projects" on public.projects for all to authenticated
  using (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'))
  with check (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'));
create policy "Manage certificates" on public.certificates for all to authenticated
  using (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'))
  with check (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'));

-- Validate only new submissions and content edits. Legacy rows can still be pinned.
drop policy "Admin delete comments" on public.portfolio_comments;
drop policy "Admin update comments" on public.portfolio_comments;
drop policy "Allow public insert on portfolio_comments" on public.portfolio_comments;
drop policy "Allow public read access on portfolio_comments" on public.portfolio_comments;
create function public.stamp_guestbook_entry()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.created_at := now();
  end if;
  if char_length(new.user_name) not between 1 and 15 or new.user_name !~ '[^[:space:]]'
     or char_length(new.content) not between 1 and 200 or new.content !~ '[^[:space:]]' then
    raise exception 'Invalid guestbook name or message' using errcode = '23514';
  end if;
  if new.profile_image is not null and (length(new.profile_image) > 1024 or
     new.profile_image !~* '^https://[a-z0-9.-]+/storage/v1/object/public/profile-images/profile-images/([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}|[a-z0-9_-]{1,64}_[a-z0-9_-]{1,64})[.](jpe?g|png|webp|gif|avif)$') then
    raise exception 'Invalid guestbook avatar' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.stamp_guestbook_entry() from public, anon, authenticated;
create trigger stamp_entry before insert or update of user_name, content, profile_image
  on public.portfolio_comments for each row execute function public.stamp_guestbook_entry();

revoke all on public.portfolio_comments from public, anon, authenticated;
grant select on public.portfolio_comments to anon, authenticated;
grant insert (user_name, profile_image, content, created_at, is_pinned)
  on public.portfolio_comments to anon, authenticated;
grant update (user_name, profile_image, content, is_pinned), delete on public.portfolio_comments to authenticated;
create policy "Read guestbook" on public.portfolio_comments for select to anon, authenticated using (true);
create policy "Sign guestbook" on public.portfolio_comments for insert to anon, authenticated
  with check (is_pinned is false);
create policy "Moderate guestbook" on public.portfolio_comments for update to authenticated
  using (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'))
  with check (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'));
create policy "Delete guestbook entries" on public.portfolio_comments for delete to authenticated
  using (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'));

-- Configure the three existing buckets only. Never edit object rows or stored files.
update storage.buckets set file_size_limit = 5242880,
  allowed_mime_types = case when id = 'profile-images'
    then array['image/jpeg','image/png','image/webp','image/gif','image/avif']
    else array['image/jpeg','image/png','image/webp'] end
where id in ('profile-images','project-images','certificate-images');

-- Public downloads use public URLs. Only CV metadata needs a public list policy.
drop policy "Enable read access for all users" on storage.objects;
drop policy "Public read project images" on storage.objects;
drop policy "public read certificate images" on storage.objects;
drop policy "Allow public to upload profile images" on storage.objects;
drop policy "admin upload certificate images" on storage.objects;
drop policy "Admin upload project images" on storage.objects;
-- Support current UUID names and older timestamp_suffix avatar uploads.
create policy "Add guestbook avatar" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'profile-images' and name ~* '^profile-images/([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}|[a-z0-9_-]{1,64}_[a-z0-9_-]{1,64})[.](jpe?g|png|webp|gif|avif)$');
create policy "Manage portfolio images" on storage.objects for all to authenticated
  using (bucket_id in ('project-images','certificate-images','profile-images')
    and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'))
  with check (bucket_id in ('project-images','certificate-images','profile-images')
    and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'));

do $check$
begin
  if (select count(*) from storage.buckets where id in ('profile-images','project-images','certificate-images')
       and file_size_limit = 5242880 and allowed_mime_types is not null) <> 3 then
    raise exception 'Bucket limits not applied';
  end if;
end;
$check$;
