-- Update 8: Erinnerungen, die sich selbst prüfen.
-- Erst update_4.sql bis update_7.sql, dann das hier komplett in den Supabase SQL Editor kopieren und auf "Run" tippen.
-- Deine Daten bleiben, mehrfach ausführen schadet nicht.
--
-- Neu: Klappt ein Versuch nicht, kommt er fünf Minuten später nochmal. Ein Fehler hält nicht mehr alles andere auf.
-- Sonntags fragt die App, ob du die Woche planen willst. Unten steht als Ergebnis, wie es gerade aussieht,
-- und innerhalb von fünf Minuten kommt eine Probe aufs Handy.

create table if not exists public.push_lauf (id int primary key default 1 check (id = 1), am timestamptz, fehler text, fehler_am timestamptz);
alter table public.push_lauf enable row level security;
revoke all on public.push_lauf from anon, authenticated;
insert into public.push_lauf (id) values (1) on conflict do nothing;

create or replace function push.fehler(t text) returns void language sql volatile set search_path = '' as $$
  update public.push_lauf set fehler = left(t, 300), fehler_am = clock_timestamp() where id = 1 $$;

-- Alle Handys eines Nutzers anklingeln, liefert den besten Status (201 = angekommen, 0 = kein Handy angemeldet)
create or replace function push.klingeln(u uuid) returns int language plpgsql volatile set search_path = '' as $$
declare a record; st int; c text; erg int := 0; k text;
begin
  begin perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '10000'); perform extensions.http_set_curlopt('CURLOPT_CONNECTTIMEOUT_MS', '6000'); exception when others then null; end;
  select pub into k from public.push_schluessel where id = 1;
  for a in select endpoint from public.push_abo where user_id = u loop
    c := null;
    begin
      select status, content into st, c from extensions.http(('POST', a.endpoint, array[
        extensions.http_header('Authorization', 'vapid t=' || push.ausweis(substring(a.endpoint from '^https?://[^/]+')) || ', k=' || k),
        extensions.http_header('TTL', '7200'), extensions.http_header('Urgency', 'high')], 'application/octet-stream', '')::extensions.http_request);
    exception when others then st := 599; c := sqlerrm; end;
    if st not between 200 and 299 then perform push.fehler('Push-Dienst ' || st || ': ' || coalesce(c, '')); end if;
    if st in (404, 410) then delete from public.push_abo where endpoint = a.endpoint; end if;
    if erg = 0 or st between 200 and 299 then erg := st; end if;
  end loop;
  return erg;
end $$;

-- Die folgenden drei legen nur ab, was dran ist (status leer). Geklingelt wird danach in push.raus().
create or replace function push.takt(zeit timestamptz default now()) returns int language plpgsql volatile set search_path = '' as $$
declare jetzt timestamp := zeit at time zone 'Europe/Berlin'; e record; c record; m int := extract(hour from jetzt)::int * 60 + extract(minute from jetzt)::int; n int := 0;
begin
  for e in select * from (
      select v.user_id, x->>'id' as id, x->>'art' as art, coalesce(x->>'text', '') as eigen, x->>'an' = 'true' as an,
        case when x->>'zeit' ~ '^([01]\d|2[0-3]):[0-5]\d$' then split_part(x->>'zeit', ':', 1)::int * 60 + split_part(x->>'zeit', ':', 2)::int end as um
      from public.veedel_state v, jsonb_array_elements(case when jsonb_typeof(v.value) = 'array' then v.value else '[]'::jsonb end) x where v.key = 'erinner') q
    where q.an and q.id is not null and m >= q.um and m < q.um + 30
      and exists (select 1 from public.push_abo a where a.user_id = q.user_id)
      and not exists (select 1 from public.push_log l where l.user_id = q.user_id and l.rid = q.id and l.tag = jetzt::date)
  loop
    begin
      select * into c from push.inhalt(e.user_id, e.art, e.eigen, jetzt);
    exception when others then
      perform push.fehler('Erinnerung ' || e.id || ': ' || sqlerrm);
      select 'Schau kurz rein'::text as titel, 'In deinem Köln ist noch was offen.'::text as inhalt, './'::text as ziel into c;
    end;
    if c.titel is null then continue; end if;
    insert into public.push_log (user_id, rid, tag, titel, inhalt, ziel, am) values (e.user_id, e.id, jetzt::date, c.titel, coalesce(c.inhalt, ''), c.ziel, clock_timestamp()) on conflict do nothing; n := n + 1;
  end loop;
  if extract(hour from jetzt) = 3 and extract(minute from jetzt) < 5 then
    delete from public.push_log where am < now() - interval '30 days';
    begin delete from cron.job_run_details where end_time < now() - interval '3 days'; exception when others then null; end;
  end if;
  return n;
end $$;

-- ToDos mit Uhrzeit (z) und Erinnerung (er = Minuten vorher). Jedes klingelt einmal am Tag.
create or replace function push.todos(zeit timestamptz default now()) returns int language plpgsql volatile set search_path = '' as $$
declare jetzt timestamp := zeit at time zone 'Europe/Berlin'; e record; n int := 0;
begin
  for e in select * from (
      select f.user_id, f.x->>'id' as id, f.x->>'t' as t, f.x->>'z' as z,
        case when f.x->>'d' in (jetzt::date::text, (jetzt::date + 1)::text) and f.x->>'z' ~ '^([01]\d|2[0-3]):[0-5]\d$' and f.x->>'er' ~ '^\d{1,4}$' and coalesce(f.x->>'done', 'false') <> 'true'
          then (f.x->>'d')::date + (f.x->>'z')::time - make_interval(mins => (f.x->>'er')::int) end as um
      from (
        select v.user_id, jsonb_array_elements(case when jsonb_typeof(v.value->'ged') = 'array' then v.value->'ged' else '[]'::jsonb end) as x from public.veedel_state v where v.key = 'l'
        union all select v.user_id, jsonb_array_elements(case when jsonb_typeof(l->'p') = 'array' then l->'p' else '[]'::jsonb end) from public.veedel_state v, jsonb_array_elements(case when jsonb_typeof(v.value) = 'array' then v.value else '[]'::jsonb end) l where v.key = 'themen') f) q
    where q.id is not null and jetzt >= q.um and jetzt < q.um + interval '30 minutes' and exists (select 1 from public.push_abo a where a.user_id = q.user_id) order by q.z
  loop
    insert into public.push_log (user_id, rid, tag, titel, inhalt, ziel, am) values (e.user_id, 'todo:' || e.id || ':' || e.z, jetzt::date, coalesce(e.t, 'ToDo'), 'Um ' || e.z || ' Uhr', './?auf=todos', clock_timestamp()) on conflict do nothing; n := n + 1;
  end loop;
  return n;
end $$;

-- Sonntags: Woche planen, wenn sie noch nicht geplant ist
create or replace function push.woche(zeit timestamptz default now()) returns int language plpgsql volatile set search_path = '' as $$
declare jetzt timestamp := zeit at time zone 'Europe/Berlin'; n int;
begin
  if extract(dow from jetzt) <> 0 then return 0; end if;
  insert into public.push_log (user_id, rid, tag, titel, inhalt, ziel, am)
    select v.user_id, 'woche', jetzt::date, 'Kurz die Woche planen?', 'Fünf Minuten, dann ist der Kopf frei.', './?auf=wplan', clock_timestamp() from public.veedel_state v
    where v.key = 'wplan' and coalesce(v.value->'erin'->>'an', 'true') = 'true' and not coalesce(v.value->'l', '{}'::jsonb) ? (jetzt::date + 1)::text
      and case when v.value->'erin'->>'zeit' ~ '^([01]\d|2[0-3]):[0-5]\d$' then jetzt >= jetzt::date + (v.value->'erin'->>'zeit')::time and jetzt < jetzt::date + (v.value->'erin'->>'zeit')::time + interval '30 minutes' else false end
      and exists (select 1 from public.push_abo a where a.user_id = v.user_id)
    on conflict do nothing;
  get diagnostics n = row_count; return n;
end $$;

-- Klingelt für alles, was noch nicht angekommen ist. Mehreres zur selben Zeit kommt in einer Mitteilung.
create or replace function push.buendeln() returns void language plpgsql volatile set search_path = '' as $$
declare u record; nr bigint;
begin
  for u in select l.user_id, sum(case when l.titel ~ '^\d+ Sachen sind dran$' then split_part(l.titel, ' ', 1)::int else 1 end) as n, string_agg(case when l.titel ~ '^\d+ Sachen sind dran$' then l.inhalt else l.titel end, ', ' order by l.am) as namen from public.push_log l
    where l.am > now() - interval '30 minutes' and l.rid <> 'test' and l.rid not like 'konzert%' and (l.status is null or l.status not between 200 and 299) group by l.user_id having count(*) > 1
  loop
    select l.id into nr from public.push_log l where l.user_id = u.user_id and l.am > now() - interval '30 minutes' and l.rid <> 'test' and l.rid not like 'konzert%' and (l.status is null or l.status not between 200 and 299) order by l.am desc limit 1;
    update public.push_log l set status = 200 where l.user_id = u.user_id and l.id <> nr and l.am > now() - interval '30 minutes' and l.rid <> 'test' and l.rid not like 'konzert%' and (l.status is null or l.status not between 200 and 299);
    update public.push_log set titel = u.n || ' Sachen sind dran', inhalt = left(u.namen, 180) where id = nr;
  end loop;
end $$;
create or replace function push.raus() returns int language plpgsql volatile set search_path = '' as $$
declare r record; st int; n int := 0;
begin
  for r in select l.id, l.user_id from public.push_log l where l.am > now() - interval '30 minutes' and l.rid <> 'test' and l.rid not like 'konzert%' and (l.status is null or l.status not between 200 and 299)
      and exists (select 1 from public.push_abo a where a.user_id = l.user_id) order by l.am loop
    st := push.klingeln(r.user_id); update public.push_log set status = st where id = r.id; n := n + 1;
  end loop;
  return n;
end $$;

-- Läuft alle 5 Minuten. Erst ablegen und festschreiben, dann klingeln, damit das Handy den Text schon findet.
create or replace procedure push.lauf() language plpgsql as $$
begin
  begin perform push.takt(); exception when others then perform push.fehler('Zeiten: ' || sqlerrm); end;
  begin perform push.todos(); exception when others then perform push.fehler('ToDos: ' || sqlerrm); end;
  begin perform push.woche(); exception when others then perform push.fehler('Woche: ' || sqlerrm); end;
  begin perform push.buendeln(); exception when others then perform push.fehler('Bündeln: ' || sqlerrm); end;
  update public.push_lauf set am = clock_timestamp() where id = 1;
  commit;
  begin perform push.raus(); exception when others then perform push.fehler('Klingeln: ' || sqlerrm); end;
end $$;

-- ---- Was die App aufrufen darf
create or replace function public.erinner_lage() returns json language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); an boolean; cf text;
begin
  if u is null then raise exception 'nicht angemeldet'; end if;
  begin
    select j.active into an from cron.job j where j.jobname = 'dennis-erinnern';
    select left(d.return_message, 200) into cf from cron.job_run_details d join cron.job j on j.jobid = d.jobid where j.jobname = 'dennis-erinnern' and d.status = 'failed' and d.start_time > now() - interval '1 hour' order by d.start_time desc limit 1;
  exception when others then null; end;
  return json_build_object('lauf', (select am from public.push_lauf where id = 1), 'takt', coalesce(an, false), 'takt_fehler', cf,
    'fehler', (select fehler from public.push_lauf where id = 1 and fehler_am > now() - interval '1 day'), 'handys', (select count(*) from public.push_abo a where a.user_id = u),
    'log', coalesce((select json_agg(x) from (select l.am, l.titel, l.status from public.push_log l where l.user_id = u and l.rid <> 'test' order by l.am desc limit 5) x), '[]'::json));
end $$;

-- Probe über genau den Weg, den auch die echten Erinnerungen nehmen
create or replace function public.erinner_probe() returns int language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := auth.uid(); n int;
begin
  if u is null then raise exception 'nicht angemeldet'; end if;
  select count(*) into n from public.push_abo a where a.user_id = u; if n = 0 then return 0; end if;
  delete from public.push_log where user_id = u and rid = 'probe';
  insert into public.push_log (user_id, rid, tag, titel, inhalt, am) values (u, 'probe', current_date, 'Die Erinnerungen laufen', 'Das kam ganz von allein, ohne dass die App offen war.', clock_timestamp());
  return n;
end $$;

create or replace function public.app_stand() returns int language sql stable security definer set search_path = '' as $$ select 8 $$;
revoke all on function public.app_stand(), public.erinner_lage(), public.erinner_probe() from public, anon;
grant execute on function public.app_stand(), public.erinner_lage(), public.erinner_probe() to authenticated;
revoke all on all functions in schema push from public, anon, authenticated;
revoke all on all procedures in schema push from public, anon, authenticated;

do $$ begin perform cron.unschedule('dennis-todos'); exception when others then null; end $$; -- steckt jetzt mit im Lauf
select cron.schedule('dennis-erinnern', '*/5 * * * *', 'call push.lauf()');

-- Probe für gleich
delete from public.push_log where rid = 'probe';
insert into public.push_log (user_id, rid, tag, titel, inhalt, am) select distinct user_id, 'probe', current_date, 'Die Erinnerungen laufen', 'Das kam ganz von allein, ohne dass die App offen war.', clock_timestamp() from public.push_abo;
notify pgrst, 'reload schema';

-- So sieht es gerade aus
select * from (
  select 1 as nr, 'Angemeldete Handys' as was, (select count(*)::text from public.push_abo) as stand
  union all select 2, 'Zeitgeber', coalesce((select case when active then 'an' else 'AUS' end from cron.job where jobname = 'dennis-erinnern'), 'FEHLT')
  union all select 3, 'Bisherige Läufe', coalesce((select string_agg(status || ' ' || n || '-mal', ', ') from (select d.status, count(*) as n from cron.job_run_details d join cron.job j on j.jobid = d.jobid where j.jobname = 'dennis-erinnern' group by d.status) x), 'noch keiner')
  union all select 4, 'Letzter Fehler beim Laufen', coalesce((select left(d.return_message, 300) from cron.job_run_details d join cron.job j on j.jobid = d.jobid where j.jobname = 'dennis-erinnern' and d.status = 'failed' order by d.start_time desc limit 1), 'keiner')
  union all select 5, 'Eingestellte Zeiten', coalesce((select string_agg((x->>'zeit') || ' ' || (x->>'art') || case when x->>'an' = 'true' then '' else ' (aus)' end, ', ') from public.veedel_state v, jsonb_array_elements(case when jsonb_typeof(v.value) = 'array' then v.value else '[]'::jsonb end) x where v.key = 'erinner'), 'keine')
  union all select 6, 'Zuletzt verschickt', coalesce((select string_agg(to_char(am at time zone 'Europe/Berlin', 'DD.MM. HH24:MI') || ' ' || rid || ' (' || coalesce(status::text, 'offen') || ')', ', ' order by am desc) from (select * from public.push_log order by am desc limit 8) l), 'noch nichts')
) t order by nr;
