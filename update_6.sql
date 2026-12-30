-- Update 6: Neue Konzerte in Köln als Mitteilung aufs Handy.
-- Einmal komplett in den Supabase SQL Editor kopieren und auf "Run" tippen (update_4.sql muss schon drin sein).
-- Legt nur Neues an. An deinen bisherigen Daten ändert sich nichts, mehrfach ausführen schadet nicht.
--
-- So läuft es: Alle 10 Minuten zwischen 8 und 22 Uhr liest die Datenbank die öffentliche Datei neu.json
-- vom Köln Konzert Tracker. Steht dort was Neues, kommt eine einzige Mitteilung für alles zusammen.

-- Bis wohin schon gemeldet wurde
create table if not exists public.konzert_push (
  user_id uuid primary key references auth.users(id) on delete cascade,
  bis timestamptz not null default now(),
  problem_bis timestamptz not null default now()
);
alter table public.konzert_push enable row level security;
revoke all on public.konzert_push from anon, authenticated;

create or replace function push.konzert_datei() returns jsonb language plpgsql volatile set search_path = '' as $$
declare st int; c text;
begin
  select status, content into st, c from extensions.http(('GET', 'https://hauerbebe-cmyk.github.io/koeln-konzert-tracker/neu.json', null, null, null)::extensions.http_request);
  if st = 200 then return c::jsonb; end if; return null;
exception when others then raise warning 'Konzerte: %', sqlerrm; return null;
end $$;

-- Text für alles, was nach "ab" dazukam. Mehrere Termine einer Show zählen als eine.
create or replace function push.konzert_text(j jsonb, ab timestamptz) returns table (titel text, inhalt text, ziel text, bis timestamptz) language sql stable set search_path = '' as $$
  with e as (select x->>'id' as id, (x->>'am')::timestamptz as am, left(x->>'t', 120) as t, (x->>'k')::date as k, left(coalesce(x->>'o', ''), 80) as o from jsonb_array_elements(coalesce(j->'konzerte', '[]'::jsonb)) x),
  s as (select t, min(k) as k, count(*) as n, (array_agg(o order by k))[1] as o, (array_agg(id order by k))[1] as id, max(am) as am from e where am > ab and k >= (now() at time zone 'Europe/Berlin')::date group by t),
  r as (select *, row_number() over (order by k, t) as nr, count(*) over () as alle, max(am) over () as letzte from s)
  select case when max(alle) = 1 then 'Neu in Köln: ' || max(split_part(t, ' - ', 1)) else max(alle) || ' neue Konzerte in Köln' end,
    case when max(alle) = 1 then max(to_char(k, 'FMDD.FMMM.YYYY') || case when o <> '' then ', ' || o else '' end || case when n > 1 then ' und noch ein Termin' else '' end)
      else string_agg(split_part(t, ' - ', 1) || ' (' || to_char(k, 'FMDD.FMMM.') || ')', ', ' order by nr) filter (where nr <= 4) || case when max(alle) > 4 then ' und ' || max(alle) - 4 || ' mehr' else '' end end,
    case when max(alle) = 1 and max(id) ~ '^[0-9a-f]{16}$' then './?auf=kk/' || max(id) else './?auf=konzerte/neu' end, max(letzte)
  from r having count(*) > 0 $$;

-- Eine Mitteilung ablegen und anklingeln. Kommt sie nicht raus, wird sie wieder entfernt und später neu versucht.
create or replace function push.schicken(u uuid, rid_ text, titel_ text, inhalt_ text, ziel_ text) returns int language plpgsql volatile set search_path = '' as $$
declare nr bigint; st int;
begin
  insert into public.push_log (user_id, rid, tag, titel, inhalt, ziel) values (u, rid_, (now() at time zone 'Europe/Berlin')::date, titel_, inhalt_, ziel_)
    on conflict (user_id, rid, tag) do update set titel = excluded.titel, inhalt = excluded.inhalt, ziel = excluded.ziel, am = now() returning id into nr;
  st := push.klingeln(u);
  if st between 200 and 299 then update public.push_log set status = st where id = nr; else delete from public.push_log where id = nr; end if;
  return st;
end $$;

-- Läuft alle 10 Minuten
create or replace function push.konzerte(zeit timestamptz default now()) returns int language plpgsql volatile set search_path = '' as $$
declare h int := extract(hour from zeit at time zone 'Europe/Berlin'); w record; c record; p record; j jsonb; st int; n int := 0;
begin
  if h < 8 or h >= 22 then return 0; end if;
  insert into public.konzert_push (user_id) select distinct user_id from public.push_abo on conflict do nothing;
  for w in select k.* from public.konzert_push k where exists (select 1 from public.push_abo a where a.user_id = k.user_id)
    and not exists (select 1 from public.veedel_state v where v.user_id = k.user_id and v.key = 'konzertpush' and v.value->>'an' = 'false')
  loop
    if j is null then j := push.konzert_datei(); if j is null then return 0; end if; end if;
    select * into c from push.konzert_text(j, w.bis);
    if c.titel is not null then
      st := push.schicken(w.user_id, 'konzert:' || extract(epoch from c.bis)::bigint, c.titel, c.inhalt, c.ziel);
      if st between 200 and 299 then update public.konzert_push set bis = c.bis where user_id = w.user_id; n := n + 1; end if;
      continue; -- ein Problem meldet erst der nächste Lauf, sonst überschreibt es die Konzerte
    end if;
    select (x->>'am')::timestamptz as am, left(x->>'text', 160) as t into p from jsonb_array_elements(coalesce(j->'probleme', '[]'::jsonb)) x where (x->>'am')::timestamptz > w.problem_bis order by 1 desc limit 1;
    if p.t is not null then
      st := push.schicken(w.user_id, 'konzertproblem', 'Konzertliste hat ein Problem', p.t, './?auf=konzerte');
      if st between 200 and 299 then update public.konzert_push set problem_bis = p.am where user_id = w.user_id; n := n + 1; end if;
    elsif (j->>'stand')::timestamptz < zeit - interval '36 hours' and not exists (select 1 from public.push_log l where l.user_id = w.user_id and l.rid = 'konzertstill' and l.am > now() - interval '7 days') then
      st := push.schicken(w.user_id, 'konzertstill', 'Konzertliste steht still', 'Seit über einem Tag kam nichts Neues vom Tracker.', './?auf=konzerte'); n := n + 1;
    end if;
  end loop;
  return n;
end $$;

-- Test aus der App: schickt die Konzerte der letzten Tage, ohne den Stand zu verändern
create or replace function public.konzert_test() returns int language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := auth.uid(); c record; j jsonb;
begin
  if u is null then raise exception 'nicht angemeldet'; end if;
  if not exists (select 1 from public.push_abo a where a.user_id = u) then return 0; end if;
  j := push.konzert_datei(); if j is null then raise exception 'Komme gerade nicht an die Konzertliste'; end if;
  select * into c from push.konzert_text(j, now() - interval '7 days');
  return push.schicken(u, 'konzerttest', coalesce(c.titel, 'Konzerte in Köln'), coalesce(c.inhalt, 'Klappt. Gerade gibt es nichts Neues.'), coalesce(c.ziel, './?auf=konzerte'));
end $$;

revoke all on all functions in schema push from public, anon, authenticated;
revoke all on function public.konzert_test() from public, anon, authenticated;
grant execute on function public.konzert_test() to authenticated;

select cron.schedule('dennis-konzerte', '*/10 * * * *', 'select push.konzerte()');
notify pgrst, 'reload schema';
