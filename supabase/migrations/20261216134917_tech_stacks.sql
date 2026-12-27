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
