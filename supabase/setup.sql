-- EkiZR Portfolio | Full installation for a NEW Supabase project
-- Run this file once in the SQL Editor. It includes the historical migrations.
-- Replace both production origins in the traffic counter before running.
-- Create your first admin separately, following README.md.
begin;

-- Access is assigned by an operator in the SQL Editor, never by the browser.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'admin'))
);
alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.profiles to authenticated;
create policy "Read own role" on public.profiles for select to authenticated
  using (id = (select auth.uid()));

-- Column names are case-sensitive in the REST API.
create table public.projects (
  id bigint generated always as identity primary key,
  "Title" text not null check (length(trim("Title")) > 0),
  "Description" text not null default '',
  "Img" text not null default '',
  "Link" text not null default '',
  "Github" text not null default '',
  "TechStack" text[] not null default '{}',
  "Features" text[] not null default '{}',
  created_at timestamptz not null default now()
);
create table public.certificates (
  id bigint generated always as identity primary key,
  "Img" text not null check (length(trim("Img")) > 0),
  created_at timestamptz not null default now()
);
alter table public.projects enable row level security;
alter table public.certificates enable row level security;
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

-- Guestbook. The composer sends created_at, but the database sets the final timestamp.
create table public.portfolio_comments (
  id bigint generated always as identity primary key,
  user_name text not null check (length(trim(user_name)) between 1 and 15),
  profile_image text check (profile_image is null or
    (length(profile_image) <= 1024 and profile_image ~ '^https://[^/]+/storage/v1/object/public/profile-images/profile-images/[a-f0-9-]{36}[.][a-zA-Z0-9]+$')),
  content text not null check (length(trim(content)) between 1 and 200),
  created_at timestamptz not null default now(),
  is_pinned boolean not null default false
);
create index guestbook_feed on public.portfolio_comments (is_pinned desc, created_at desc, id desc);
create function public.stamp_guestbook_entry()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.created_at := now();
  return new;
end;
$$;
revoke all on function public.stamp_guestbook_entry() from public, anon, authenticated;
create trigger stamp_entry before insert on public.portfolio_comments
  for each row execute function public.stamp_guestbook_entry();

alter table public.portfolio_comments enable row level security;
revoke all on public.portfolio_comments from public, anon, authenticated;
grant select on public.portfolio_comments to anon, authenticated;
grant insert (user_name, profile_image, content, created_at, is_pinned)
  on public.portfolio_comments to anon, authenticated;
grant update (is_pinned), delete on public.portfolio_comments to authenticated;
create policy "Read guestbook" on public.portfolio_comments for select to anon, authenticated using (true);
create policy "Sign guestbook" on public.portfolio_comments for insert to anon, authenticated
  with check (is_pinned = false);
create policy "Pin guestbook entries" on public.portfolio_comments for update to authenticated
  using (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'))
  with check (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'));
create policy "Delete guestbook entries" on public.portfolio_comments for delete to authenticated
  using (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'));

do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime'
      and schemaname = 'public' and tablename = 'portfolio_comments') then
    alter publication supabase_realtime add table public.portfolio_comments;
  end if;
end;
$$;

-- Public files. Each bucket limits uploads to 5 MiB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('project-images', 'project-images', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('certificate-images', 'certificate-images', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('profile-images', 'profile-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif','image/avif']);

-- The guestbook uploader creates profile-images/<uuid>.<extension> inside the bucket.
create policy "Add guestbook avatar" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'profile-images'
    and name ~* '^profile-images/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}[.](jpe?g|png|webp|gif|avif)$');
create policy "Manage portfolio images" on storage.objects for all to authenticated
  using (bucket_id in ('project-images','certificate-images','profile-images')
    and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'))
  with check (bucket_id in ('project-images','certificate-images','profile-images')
    and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'));

-- CV reader and publisher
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

-- Technology catalog and starter icons
create table public.tech_stacks (
  id bigint generated always as identity primary key,
  language text not null check (length(trim(language)) between 1 and 60),
  icon text not null check (length(icon) between 1 and 260000)
);
create unique index tech_stacks_name on public.tech_stacks (lower(trim(language)));
alter table public.tech_stacks enable row level security;
revoke all on public.tech_stacks from anon, authenticated;
grant select on public.tech_stacks to anon, authenticated;
grant insert, update, delete on public.tech_stacks to authenticated;
create policy "Public stack" on public.tech_stacks for select using (true);
create policy "Manage stack" on public.tech_stacks for all to authenticated
  using (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'))
  with check (exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'));

insert into public.tech_stacks (language, icon) values
  ('SweetAlert2', '/SweetAlert.svg'),
  ('Vercel', '/vercel.svg'),
  ('Material UI', '/MUI.svg'),
  ('Firebase', '/firebase.svg'),
  ('Bootstrap', '/bootstrap.svg'),
  ('Node JS', '/nodejs.svg'),
  ('Vite', '/vite.svg'),
  ('ReactJS', '/reactjs.svg'),
  ('Tailwind CSS', '/tailwind.svg'),
  ('JavaScript', '/javascript.svg'),
  ('CSS', '/css.svg'),
  ('HTML', '/html.svg');

-- Daily analytics. Change the two HTTPS origins below for your deployment.
create schema portfolio_metrics;
revoke all on schema portfolio_metrics from public;
grant usage on schema portfolio_metrics to anon, authenticated;

create table public.portfolio_daily_views (
  day date not null,
  page text not null,
  views bigint not null check (views > 0),
  primary key(day, page)
);
alter table public.portfolio_daily_views enable row level security;
revoke all on public.portfolio_daily_views from public, anon, authenticated;
grant select on public.portfolio_daily_views to authenticated;
create policy "Admin reads traffic" on public.portfolio_daily_views
for select to authenticated using (
  exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin')
);

-- Short-lived, per-page random keys. No network address or browser fingerprint.
create table portfolio_metrics.view_cooldowns (
  token uuid primary key,
  expires_at timestamptz not null
);
alter table portfolio_metrics.view_cooldowns enable row level security;
revoke all on portfolio_metrics.view_cooldowns from public, anon, authenticated;
create index view_cooldowns_expiry on portfolio_metrics.view_cooldowns(expires_at);

create function portfolio_metrics.count_once(page_key text, view_token uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if view_token is null or page_key is null or length(page_key)>26 then return; end if;
  if coalesce(current_setting('request.headers',true)::jsonb->>'origin','')
    not in ('https://ekizr.com','https://www.ekizr.com') then return; end if;
  if page_key not in ('home','about') then
    if page_key !~ '^project:[1-9][0-9]{0,17}$' then return; end if;
    if not exists (select 1 from public.projects where id = split_part(page_key,':',2)::bigint)
      then return; end if;
  end if;
  delete from portfolio_metrics.view_cooldowns where expires_at <= now();
  insert into portfolio_metrics.view_cooldowns (token, expires_at)
    values (view_token, now() + interval '30 minutes')
    on conflict do nothing;
  if found then
    insert into public.portfolio_daily_views as daily(day, page, views)
      values ((now() at time zone 'Asia/Jakarta')::date, page_key, 1)
      on conflict(day, page) do update set views = daily.views + 1;
  end if;
end;
$$;
revoke all on function portfolio_metrics.count_once(text, uuid) from public, anon, authenticated;
grant execute on function portfolio_metrics.count_once(text, uuid) to anon, authenticated;

create function public.record_portfolio_view(page_key text, view_token uuid)
returns void language sql security invoker set search_path = '' as $$
  select portfolio_metrics.count_once(page_key,view_token);
$$;
revoke all on function public.record_portfolio_view(text, uuid) from public, anon, authenticated;
grant execute on function public.record_portfolio_view(text, uuid) to anon, authenticated;

commit;
