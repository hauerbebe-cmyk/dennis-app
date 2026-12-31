-- Update 7: ToDos mit Uhrzeit klingeln pünktlich.
-- Erst update_4.sql bis update_6.sql, dann das hier in den Supabase SQL Editor kopieren und auf "Run" tippen.
-- Deine Daten bleiben, mehrfach ausführen schadet nicht.

-- ToDos von heute mit Uhrzeit (z) und Erinnerung (er = Minuten vorher). Jedes klingelt einmal am Tag, mehrere zur selben Zeit in einer Mitteilung.
create or replace function push.todos(zeit timestamptz default now()) returns int language plpgsql volatile set search_path = '' as $$
declare jetzt timestamp := zeit at time zone 'Europe/Berlin'; n record; e record; nr bigint; letzte bigint; m int; namen text; st int; ges int := 0;
begin
  for n in select distinct a.user_id from public.push_abo a loop
    m := 0; namen := ''; letzte := null;
    for e in select f.x->>'id' as id, f.x->>'t' as t, f.x->>'z' as z from (
        select jsonb_array_elements(case when jsonb_typeof(v.value->'ged') = 'array' then v.value->'ged' else '[]'::jsonb end) as x from public.veedel_state v where v.user_id = n.user_id and v.key = 'l'
        union all select jsonb_array_elements(case when jsonb_typeof(l->'p') = 'array' then l->'p' else '[]'::jsonb end) from public.veedel_state v, jsonb_array_elements(case when jsonb_typeof(v.value) = 'array' then v.value else '[]'::jsonb end) l where v.user_id = n.user_id and v.key = 'themen') f
      where not coalesce((f.x->>'done')::boolean, false) and f.x->>'d' in (jetzt::date::text, (jetzt::date + 1)::text) and f.x->>'z' ~ '^([01]\d|2[0-3]):[0-5]\d$' and f.x->>'er' ~ '^\d{1,4}$'
        and jetzt >= (f.x->>'d')::date + (f.x->>'z')::time - make_interval(mins => (f.x->>'er')::int) and jetzt < (f.x->>'d')::date + (f.x->>'z')::time - make_interval(mins => (f.x->>'er')::int) + interval '30 minutes'
      order by f.x->>'z'
    loop
      insert into public.push_log (user_id, rid, tag, titel, inhalt, ziel, am) values (n.user_id, 'todo:' || e.id || ':' || e.z, jetzt::date, e.t, 'Um ' || e.z || ' Uhr', './?auf=todos', clock_timestamp()) on conflict do nothing returning push_log.id into nr;
      if nr is null then continue; end if;
      m := m + 1; namen := namen || case when m > 1 then ', ' else '' end || e.t; letzte := nr;
    end loop;
    if letzte is null then continue; end if;
    if m > 1 then update public.push_log set titel = m || ' ToDos sind dran', inhalt = left(namen, 180) where push_log.id = letzte; end if;
    st := push.klingeln(n.user_id); update public.push_log set status = st where push_log.id = letzte; ges := ges + 1;
  end loop;
  return ges;
end $$;

create or replace function public.app_stand() returns int language sql stable security definer set search_path = '' as $$ select 7 $$;
revoke all on function public.app_stand() from public, anon;
grant execute on function public.app_stand() to authenticated;
revoke all on all functions in schema push from public, anon, authenticated;

select cron.schedule('dennis-todos', '*/5 * * * *', 'select push.todos()');
