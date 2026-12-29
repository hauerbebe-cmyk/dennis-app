-- Update 5: Die Journal-Erinnerung kennt jetzt Morgen und Abend.
-- Erst update_4.sql, dann das hier in den Supabase SQL Editor kopieren und auf "Run" tippen.
-- Ändert nur, wann erinnert wird. Deine Daten bleiben, mehrfach ausführen schadet nicht.

create or replace function push.inhalt(u uuid, art text, eigen text, jetzt timestamp) returns table (titel text, inhalt text, ziel text) language plpgsql stable set search_path = '' as $$
declare heute date := jetzt::date; teil int := case when extract(hour from jetzt) < 11 then 0 when extract(hour from jetzt) < 17 then 1 else 2 end; h record; p record; g text; j jsonb; m int;
begin
  if art = 'eigen' then return query select coalesce(nullif(trim(eigen), ''), 'Kurze Erinnerung'), ''::text, './'::text; return; end if;
  if art = 'journal' then
    if extract(hour from jetzt) < 14 then
      if not exists (select 1 from public.journal x where x.user_id = u and x.date = heute and x.typ = 'morgen') then return query select 'Was wird heute dein Highlight?'::text, 'Eine Sache reicht.'::text, './?auf=journal'::text; end if;
    elsif not exists (select 1 from public.journal x where x.user_id = u and x.date = heute and x.typ <> 'morgen') then return query select 'Wie war dein Tag?'::text, 'Ein Satz oder ein Mond reicht.'::text, './?auf=journal'::text; end if;
    return;
  end if;
  if art = 'todos' then
    select count(*)::int, string_agg(t, ', ' order by d) filter (where nr <= 3) into m, g from (
      select x->>'t' as t, x->>'d' as d, row_number() over (order by x->>'d') as nr from (
        select jsonb_array_elements(coalesce(value->'ged', '[]'::jsonb)) as x from public.veedel_state where user_id = u and key = 'l'
        union all select jsonb_array_elements(coalesce(l->'p', '[]'::jsonb)) from public.veedel_state v, jsonb_array_elements(v.value) l where v.user_id = u and v.key = 'themen' and jsonb_typeof(v.value) = 'array') a
      where coalesce(x->>'d', '') <> '' and x->>'d' <= heute::text and not coalesce((x->>'done')::boolean, false)) f;
    if m > 0 then return query select case when m = 1 then 'Ein ToDo ist fällig' else m || ' ToDos sind fällig' end, g || case when m > 3 then ' und mehr' else '' end, './?auf=todos'::text; end if;
    return;
  end if;
  select x.title, x.slot into p from public.plan x where x.date = heute and not coalesce(x.done, false) and x.kind not in ('rest', 'free') limit 1;
  select value into j from public.veedel_state where user_id = u and key = 'habits';
  select e.id, e.name, e.mini into h from (
    select q->>'id' as id, q->>'name' as name, coalesce(q->>'mini', '') as mini, coalesce((q->>'part')::int, 1) as part, coalesce((q->>'soll')::int, 1) as soll, coalesce((q->>'ziel')::int, 7) as wochenziel, coalesce((q->>'woche')::boolean, false) as woche
    from jsonb_array_elements(coalesce(j, '[]'::jsonb)) q where not coalesce((q->>'aus')::boolean, false)) e
  where e.part <= teil
    and not exists (select 1 from public.habit_log l where l.user_id = u and l.habit_id = e.id and l.date = heute and l.n >= case when e.woche then 1 else e.soll end)
    and (select case when e.woche then coalesce(sum(l.n), 0) else count(*) filter (where l.n >= e.soll) end from public.habit_log l where l.user_id = u and l.habit_id = e.id and l.date >= date_trunc('week', heute)::date and l.date <= heute) < e.wochenziel
  order by e.part desc, random() limit 1;
  if h.id is not null then return query select h.name::text, trim(h.mini || case when p.title is not null and h.id <> 'joggen' then case when h.mini <> '' then '. ' else '' end || 'Später noch: ' || p.title || coalesce(', ' || nullif(p.slot, ''), '') else '' end), './?auf=h/' || h.id; return; end if;
  if p.title is not null then return query select p.title::text, coalesce(p.slot, '')::text, './'::text; return; end if;
  select value into j from public.veedel_state where user_id = u and key = 'kochen'; m := case when heute < date '2027-01-01' then 99 when heute > date '2027-12-31' then 11 else extract(month from heute)::int - 1 end; -- Kochplan startet 2027
  select x->>'t' into g from jsonb_array_elements(coalesce(j->'m'->m->'g', '[]'::jsonb)) x where not coalesce((x->>'done')::boolean, false) limit 1;
  if g is not null and teil > 0 then return query select 'Lust zu kochen?'::text, g, './?auf=kochen'::text; end if;
end $$;
revoke all on all functions in schema push from public, anon, authenticated;
