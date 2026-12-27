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

-- Only accept known pages. The origin filter excludes preview deployments,
-- but cannot prove that an event came from a human.
create function portfolio_metrics.increment_view(page_key text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(current_setting('request.headers',true)::jsonb->>'origin','')
    not in ('https://ekizr.com','https://www.ekizr.com') then return; end if;
  if page_key is null or length(page_key) > 26 then return; end if;
  if page_key not in ('home','about') then
    if page_key !~ '^project:[1-9][0-9]{0,17}$' then return; end if;
    if not exists (select 1 from public.projects where id = split_part(page_key,':',2)::bigint)
      then return; end if;
  end if;
  insert into public.portfolio_daily_views as daily(day,page,views)
    values ((now() at time zone 'Asia/Jakarta')::date,page_key,1)
    on conflict(day,page) do update set views=daily.views+1;
end;
$$;
revoke all on function portfolio_metrics.increment_view(text) from public, anon, authenticated;
grant execute on function portfolio_metrics.increment_view(text) to anon, authenticated;

create function public.record_portfolio_view(page_key text)
returns void language sql security invoker set search_path = '' as $$
  select portfolio_metrics.increment_view(page_key);
$$;
revoke all on function public.record_portfolio_view(text) from public, anon, authenticated;
grant execute on function public.record_portfolio_view(text) to anon, authenticated;
