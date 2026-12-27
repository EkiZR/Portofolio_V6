-- Short-lived, per-page random keys. No network address or browser fingerprint.
create table portfolio_metrics.view_cooldowns (
  token uuid primary key,
  expires_at timestamptz not null
);
alter table portfolio_metrics.view_cooldowns enable row level security;
revoke all on portfolio_metrics.view_cooldowns from public, anon, authenticated;
create index view_cooldowns_expiry on portfolio_metrics.view_cooldowns(expires_at);

-- Only the checked wrapper can call the original counter.
revoke execute on function portfolio_metrics.increment_view(text) from public, anon, authenticated;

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
  if found then perform portfolio_metrics.increment_view(page_key); end if;
end;
$$;
revoke all on function portfolio_metrics.count_once(text, uuid) from public, anon, authenticated;
grant execute on function portfolio_metrics.count_once(text, uuid) to anon, authenticated;

drop function public.record_portfolio_view(text);
create function public.record_portfolio_view(page_key text, view_token uuid)
returns void language sql security invoker set search_path = '' as $$
  select portfolio_metrics.count_once(page_key,view_token);
$$;
revoke all on function public.record_portfolio_view(text, uuid) from public, anon, authenticated;
grant execute on function public.record_portfolio_view(text, uuid) to anon, authenticated;
