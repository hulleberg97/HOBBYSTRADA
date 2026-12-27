-- HOBBYSTRADA – oppdatering 24: besøksoversikt i admin.
-- Kjør én gang i Supabase: SQL Editor → New query → lim inn → Run.

-- Ferdig summerte tall per dag. Ingen rad handler om én person: ingen IP-adresse, ingen bruker, ingen id og ikke noe klokkeslett.
create table if not exists public.besok_dag (
  dag date not null,
  side text not null,
  kilde text not null,
  enhet text not null,
  besok integer not null default 0,
  visninger integer not null default 0,
  primary key (dag, side, kilde, enhet)
);
alter table public.besok_dag enable row level security;
revoke all on public.besok_dag from anon, authenticated;
grant select, insert, update, delete on public.besok_dag to service_role;

-- Legger én sidevisning til dagens tall. p_nytt er sann når noen kommer inn på nettsiden utenfra.
create or replace function public.tell_besok(p_side text, p_kilde text, p_enhet text, p_nytt boolean)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.besok_dag as b (dag, side, kilde, enhet, besok, visninger)
  values ((now() at time zone 'Europe/Oslo')::date, p_side, p_kilde, p_enhet, case when p_nytt then 1 else 0 end, 1)
  on conflict (dag, side, kilde, enhet)
  do update set besok = b.besok + excluded.besok, visninger = b.visninger + 1;
$$;
revoke all on function public.tell_besok(text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.tell_besok(text, text, text, boolean) to service_role;
