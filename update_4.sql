-- Update 4: Erinnerungen aufs Handy, Trainingsplan zum Anpassen, Teilen aus anderen Apps.
-- Einmal komplett in den Supabase SQL Editor kopieren und auf "Run" tippen.
-- Legt nur Neues an. An deinen bisherigen Daten ändert sich nichts, mehrfach ausführen schadet nicht.
--
-- So läuft es: Alle 5 Minuten schaut die Datenbank, ob eine Erinnerung dran ist. Ist noch was offen,
-- klingelt sie beim Handy an (Web Push ohne Inhalt). Die App holt sich den Text dann selbst ab,
-- er geht also nicht über Apples Server.

create extension if not exists pgcrypto with schema extensions;
create extension if not exists http with schema extensions;
create extension if not exists pg_cron;

-- Schlüssel, mit dem sich die Datenbank beim Push-Dienst ausweist. Kein Login darf ihn lesen.
create table if not exists public.push_schluessel (
  id int primary key default 1 check (id = 1),
  d numeric not null,
  pub text not null
);
create table if not exists public.push_ausweis (aud text primary key, jwt text not null, bis timestamptz not null);

-- Handys, die Erinnerungen bekommen
create table if not exists public.push_abo (
  endpoint text primary key check (endpoint like 'https://%'),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  geraet text not null default '',
  seit timestamptz not null default now()
);

-- Was wann erinnert wurde
create table if not exists public.push_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  rid text not null,
  tag date not null,
  titel text not null,
  inhalt text not null default '',
  ziel text not null default './',
  am timestamptz not null default now(),
  status int,
  unique (user_id, rid, tag)
);

alter table public.push_schluessel enable row level security;
alter table public.push_ausweis enable row level security;
alter table public.push_abo enable row level security;
alter table public.push_log enable row level security;
revoke all on public.push_schluessel, public.push_ausweis, public.push_abo, public.push_log from anon, authenticated;
grant select, insert, update, delete on public.push_abo to authenticated;
grant select on public.push_log to authenticated;
drop policy if exists "nur meine" on public.push_abo;
create policy "nur meine" on public.push_abo for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "nur meine" on public.push_log;
create policy "nur meine" on public.push_log for select to authenticated using ((select auth.uid()) = user_id);

-- ---- Unterschrift nach ES256 (Kurve P-256), damit kein Zusatzdienst nötig ist
create schema if not exists push;
revoke all on schema push from public, anon, authenticated;

create or replace function push.zahl(b bytea) returns numeric language plpgsql immutable strict set search_path = '' as $$
declare r numeric := 0; i int;
begin for i in 0..length(b) - 1 loop r := r * 256 + get_byte(b, i); end loop; return r; end $$;

create or replace function push.bytes32(n numeric) returns bytea language plpgsql immutable strict set search_path = '' as $$
declare b bytea := decode(repeat('00', 32), 'hex'); x numeric := n; i int;
begin for i in reverse 31..0 loop b := set_byte(b, i, mod(x, 256)::int); x := div(x, 256); end loop; return b; end $$;

create or replace function push.b64url(b bytea) returns text language sql immutable strict set search_path = '' as $$
  select rtrim(translate(encode(b, 'base64'), E'+/\n', '-_'), '=') $$;

create or replace function push.invers(a numeric, m numeric) returns numeric language plpgsql immutable strict set search_path = '' as $$
declare r0 numeric := m; r1 numeric := mod(mod(a, m) + m, m); t0 numeric := 0; t1 numeric := 1; q numeric; h numeric;
begin
  while r1 <> 0 loop q := div(r0, r1); h := r0 - q * r1; r0 := r1; r1 := h; h := t0 - q * t1; t0 := t1; t1 := h; end loop;
  return mod(mod(t0, m) + m, m);
end $$;

-- k * Grundpunkt, Ergebnis als {x, y}
create or replace function push.mal(k numeric) returns numeric[] language plpgsql immutable strict set search_path = '' as $$
declare
  p constant numeric := 115792089210356248762697446949407573530086143415290314195533631308867097853951;
  gx constant numeric := 48439561293906451759052585252797914202762949526041747995844080717082404635286;
  gy constant numeric := 36134250956749795798585127919587881956611106672985015071877198253568414405109;
  x numeric := 0; y numeric := 1; z numeric := 0; s numeric; m numeric; x2 numeric; y2 numeric; zz numeric; u numeric; h numeric; r numeric; hh numeric; hhh numeric; v numeric;
  bits text := ''; n numeric := k; i int;
begin
  while n > 0 loop bits := mod(n, 2)::text || bits; n := div(n, 2); end loop;
  for i in 1..length(bits) loop
    if z <> 0 then -- verdoppeln
      zz := mod(z * z, p); m := mod(3 * (x - zz) * (x + zz), p); s := mod(4 * x * mod(y * y, p), p);
      x2 := mod(m * m - 2 * s, p); y2 := mod(m * (s - x2) - 8 * mod(y * y, p) * mod(y * y, p), p); z := mod(2 * y * z, p); x := x2; y := y2;
    end if;
    if substr(bits, i, 1) = '1' then -- Grundpunkt dazu
      if z = 0 then x := gx; y := gy; z := 1;
      else
        zz := mod(z * z, p); u := mod(gx * zz, p); s := mod(gy * mod(zz * z, p), p); h := mod(u - x, p); r := mod(s - y, p);
        hh := mod(h * h, p); hhh := mod(h * hh, p); v := mod(x * hh, p);
        x2 := mod(r * r - hhh - 2 * v, p); y := mod(r * (v - x2) - y * hhh, p); x := x2; z := mod(z * h, p);
      end if;
    end if;
  end loop;
  z := push.invers(z, p); zz := mod(z * z, p);
  return array[mod(mod(x * zz, p) + p, p), mod(mod(y * mod(zz * z, p), p) + p, p)];
end $$;

create or replace function push.unterschrift(botschaft text, d numeric) returns text language plpgsql volatile strict set search_path = '' as $$
declare n constant numeric := 115792089210356248762697446949407573529996955224135760342422259061068512044369;
  e numeric := push.zahl(sha256(convert_to(botschaft, 'UTF8'))); k numeric; r numeric; s numeric;
begin
  loop
    k := mod(push.zahl(extensions.gen_random_bytes(40)), n - 1) + 1; r := mod((push.mal(k))[1], n); continue when r = 0;
    s := mod(push.invers(k, n) * mod(e + r * d, n), n); exit when s <> 0;
  end loop;
  return push.b64url(push.bytes32(r) || push.bytes32(s));
end $$;

-- Schlüsselpaar einmalig erzeugen
do $$
declare d numeric; q numeric[];
begin
  if not exists (select 1 from public.push_schluessel) then
    d := mod(push.zahl(extensions.gen_random_bytes(40)), 115792089210356248762697446949407573529996955224135760342422259061068512044368) + 1; q := push.mal(d);
    insert into public.push_schluessel (id, d, pub) values (1, d, push.b64url('\x04'::bytea || push.bytes32(q[1]) || push.bytes32(q[2])));
  end if;
end $$;

-- Ausweis für einen Push-Dienst, gilt 12 Stunden
create or replace function push.ausweis(aud_ text) returns text language plpgsql volatile set search_path = '' as $$
declare j text; k public.push_schluessel; t text;
begin
  select jwt into j from public.push_ausweis where aud = aud_ and bis > now() + interval '1 hour'; if j is not null then return j; end if;
  select * into k from public.push_schluessel where id = 1;
  t := push.b64url(convert_to('{"typ":"JWT","alg":"ES256"}', 'UTF8')) || '.' || push.b64url(convert_to(json_build_object('aud', aud_, 'exp', floor(extract(epoch from now()))::bigint + 43200, 'sub', 'https://hauerbebe-cmyk.github.io/dennis-app/')::text, 'UTF8'));
  j := t || '.' || push.unterschrift(t, k.d);
  insert into public.push_ausweis values (aud_, j, now() + interval '12 hours') on conflict (aud) do update set jwt = excluded.jwt, bis = excluded.bis;
  return j;
end $$;

-- Alle Handys eines Nutzers anklingeln, liefert den besten Status (201 = angekommen, 0 = kein Handy angemeldet)
create or replace function push.klingeln(u uuid) returns int language plpgsql volatile set search_path = '' as $$
declare a record; st int; erg int := 0; k text;
begin
  select pub into k from public.push_schluessel where id = 1;
  for a in select endpoint from public.push_abo where user_id = u loop
    begin
      select status into st from extensions.http(('POST', a.endpoint, array[
        extensions.http_header('Authorization', 'vapid t=' || push.ausweis(substring(a.endpoint from '^https?://[^/]+')) || ', k=' || k),
        extensions.http_header('TTL', '7200'), extensions.http_header('Urgency', 'high')], 'application/octet-stream', '')::extensions.http_request);
    exception when others then st := 599; raise warning 'Push: %', sqlerrm; end;
    if st in (404, 410) then delete from public.push_abo where endpoint = a.endpoint; end if;
    if erg = 0 or st between 200 and 299 then erg := st; end if;
  end loop;
  return erg;
end $$;

-- Was gerade offen ist. Liefert nichts, wenn alles geschafft ist: dann bleibt das Handy still.
create or replace function push.inhalt(u uuid, art text, eigen text, jetzt timestamp) returns table (titel text, inhalt text, ziel text) language plpgsql stable set search_path = '' as $$
declare heute date := jetzt::date; teil int := case when extract(hour from jetzt) < 11 then 0 when extract(hour from jetzt) < 17 then 1 else 2 end; h record; p record; g text; j jsonb; m int;
begin
  if art = 'eigen' then return query select coalesce(nullif(trim(eigen), ''), 'Kurze Erinnerung'), ''::text, './'::text; return; end if;
  if art = 'journal' then
    if not exists (select 1 from public.journal x where x.user_id = u and x.date = heute) then return query select 'Wie war dein Tag?'::text, 'Ein Satz oder ein Mond reicht.'::text, './?auf=journal'::text; end if;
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

-- Läuft alle 5 Minuten
create or replace function push.takt(zeit timestamptz default now()) returns int language plpgsql volatile set search_path = '' as $$
declare jetzt timestamp := zeit at time zone 'Europe/Berlin'; e record; c record; nr bigint; n int := 0; st int;
begin
  for e in select v.user_id, x->>'id' as id, x->>'art' as art, coalesce(x->>'text', '') as eigen from public.veedel_state v, jsonb_array_elements(v.value) x
    where v.key = 'erinner' and jsonb_typeof(v.value) = 'array' and coalesce((x->>'an')::boolean, false) and x->>'zeit' ~ '^([01]\d|2[0-3]):[0-5]\d$'
      and jetzt >= jetzt::date + (x->>'zeit')::time and jetzt < jetzt::date + (x->>'zeit')::time + interval '30 minutes'
      and exists (select 1 from public.push_abo a where a.user_id = v.user_id)
      and not exists (select 1 from public.push_log l where l.user_id = v.user_id and l.rid = x->>'id' and l.tag = jetzt::date)
  loop
    select * into c from push.inhalt(e.user_id, e.art, e.eigen, jetzt); if c.titel is null then continue; end if;
    insert into public.push_log (user_id, rid, tag, titel, inhalt, ziel) values (e.user_id, e.id, jetzt::date, c.titel, c.inhalt, c.ziel) on conflict do nothing returning push_log.id into nr;
    if nr is null then continue; end if;
    st := push.klingeln(e.user_id); update public.push_log set status = st where push_log.id = nr; n := n + 1;
  end loop;
  if extract(hour from jetzt) = 3 and extract(minute from jetzt) < 5 then
    delete from public.push_log where am < now() - interval '30 days';
    begin delete from cron.job_run_details where end_time < now() - interval '3 days'; exception when others then null; end;
  end if;
  return n;
end $$;

-- ---- Was die App aufrufen darf
create or replace function public.erinner_schluessel() returns text language sql stable security definer set search_path = '' as $$ select pub from public.push_schluessel where id = 1 $$;

-- Das Handy weist sich mit seiner geheimen Push-Adresse aus und bekommt den letzten Text der vergangenen zwei Stunden
create or replace function public.erinner_holen(adresse text) returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('titel', l.titel, 'inhalt', l.inhalt, 'ziel', l.ziel) from public.push_abo a join public.push_log l on l.user_id = a.user_id
  where a.endpoint = adresse and l.am > now() - interval '2 hours' order by l.am desc limit 1 $$;

create or replace function public.erinner_test() returns int language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := auth.uid(); st int;
begin
  if u is null then raise exception 'nicht angemeldet'; end if;
  delete from public.push_log where user_id = u and rid = 'test';
  insert into public.push_log (user_id, rid, tag, titel, inhalt) values (u, 'test', current_date, 'Moin aus Köln', 'Klappt. So melde ich mich ab jetzt.');
  st := push.klingeln(u); update public.push_log set status = st where user_id = u and rid = 'test'; return st;
end $$;

revoke all on function public.erinner_schluessel(), public.erinner_holen(text), public.erinner_test() from public, anon, authenticated;
grant execute on function public.erinner_schluessel(), public.erinner_test() to authenticated;
grant execute on function public.erinner_holen(text) to anon, authenticated;
revoke all on all functions in schema push from public, anon, authenticated;

-- ---- Trainingstage, die du in der App geändert hast. Die Garmin-Automatik lässt sie in Ruhe.
create table if not exists public.plan_edits (
  date date primary key, kind text not null, title text not null, details text, km numeric, slot text, original jsonb, updated_at timestamptz not null default now());
alter table public.plan_edits enable row level security;
drop policy if exists "plan_edits angemeldet" on public.plan_edits;
create policy "plan_edits angemeldet" on public.plan_edits for all to authenticated using (true) with check (true);
revoke all on public.plan_edits from anon;
grant select, insert, update, delete on public.plan_edits to authenticated, service_role;

-- ---- Teilen aus anderen Apps (iPhone-Kurzbefehl). Der persönliche Schlüssel darf nur eins: etwas in deinen Eingang legen.
create table if not exists public.teil_schluessel (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade, schluessel text not null unique);
create table if not exists public.geteilt (
  id bigint generated always as identity primary key, user_id uuid not null references auth.users(id) on delete cascade,
  inhalt text not null, am timestamptz not null default now());
alter table public.teil_schluessel enable row level security;
alter table public.geteilt enable row level security;
revoke all on public.teil_schluessel, public.geteilt from anon, authenticated;
grant select, delete on public.geteilt to authenticated;
drop policy if exists "nur meine" on public.geteilt;
create policy "nur meine" on public.geteilt for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create or replace function public.teilen_schluessel(neu boolean default false) returns text language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := auth.uid(); s text;
begin
  if u is null then raise exception 'nicht angemeldet'; end if;
  if not neu then select schluessel into s from public.teil_schluessel where user_id = u; if s is not null then return s; end if; end if;
  s := encode(extensions.gen_random_bytes(24), 'hex');
  insert into public.teil_schluessel (user_id, schluessel) values (u, s) on conflict (user_id) do update set schluessel = excluded.schluessel; return s;
end $$;

create or replace function public.merken(schluessel text, inhalt text) returns text language plpgsql volatile security definer set search_path = '' as $$
declare u uuid; t text := left(trim(coalesce(inhalt, '')), 4000);
begin
  select k.user_id into u from public.teil_schluessel k where k.schluessel = merken.schluessel;
  if u is null then return 'Der Schlüssel stimmt nicht'; end if;
  if t = '' then return 'Da kam nichts an'; end if;
  if (select count(*) from public.geteilt g where g.user_id = u) >= 200 then return 'Der Eingang ist voll'; end if;
  insert into public.geteilt (user_id, inhalt) values (u, t); return 'Gemerkt';
end $$;
revoke all on function public.teilen_schluessel(boolean), public.merken(text, text) from public, anon, authenticated;
grant execute on function public.teilen_schluessel(boolean) to authenticated;
grant execute on function public.merken(text, text) to anon, authenticated;

select cron.schedule('dennis-erinnern', '*/5 * * * *', 'select push.takt()');
notify pgrst, 'reload schema';
