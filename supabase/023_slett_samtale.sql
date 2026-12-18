-- HOBBYSTRADA – oppdatering 23: slette en samtale fra sin egen meldingsliste.
-- Kjør én gang i Supabase: SQL Editor → New query → lim inn → Run.

-- Tidspunktet kjøperen eller selgeren slettet samtalen fra listen sin. Tomt betyr at den vises.
-- Motparten beholder sin kopi, og samtalen dukker opp igjen hvis det kommer en ny melding.
alter table public.conversations add column if not exists buyer_hidden_at timestamptz;
alter table public.conversations add column if not exists seller_hidden_at timestamptz;
