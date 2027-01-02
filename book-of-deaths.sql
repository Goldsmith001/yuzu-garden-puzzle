-- Optional online Book of Deaths. Run once in your existing Supabase SQL Editor.
-- Anonymous, client-reported game statistics, NOT a cheat-proof competition.
-- No changes to the existing scores table.
begin;
create table if not exists public.yuzu_death_records (
  record_id uuid primary key,
  player_name text not null check (char_length(player_name) between 1 and 32),
  deaths integer not null check (deaths between 1 and 1000000)
);
alter table public.yuzu_death_records enable row level security;
revoke all on public.yuzu_death_records from public, anon, authenticated;

create or replace function public.yuzu_publish_deaths(p_id uuid,p_name text,p_deaths integer)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_id is null or p_name is null or char_length(btrim(p_name)) not between 1 and 32
     or p_name ~ '[[:cntrl:]]' or p_deaths is null or p_deaths not between 1 and 1000000 then
    raise exception 'Invalid death record';
  end if;
  insert into public.yuzu_death_records as existing_record(record_id,player_name,deaths)
  values(p_id,btrim(p_name),p_deaths)
  on conflict(record_id) do update set
    player_name=excluded.player_name,
    deaths=greatest(existing_record.deaths,excluded.deaths);
end;
$$;
create or replace function public.yuzu_death_rankings()
returns table(player_name text,deaths integer)
language sql stable security definer set search_path = '' as $$
  select r.player_name,r.deaths from public.yuzu_death_records r
  order by r.deaths desc,r.player_name asc,r.record_id asc limit 20;
$$;
revoke all on function public.yuzu_publish_deaths(uuid,text,integer) from public;
revoke all on function public.yuzu_death_rankings() from public;
grant execute on function public.yuzu_publish_deaths(uuid,text,integer) to anon,authenticated;
grant execute on function public.yuzu_death_rankings() to anon,authenticated;
commit;
