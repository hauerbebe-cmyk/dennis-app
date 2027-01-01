-- Update 9: Mitteilungen, die dein iPhone selbst anzeigt.
-- Erst update_4.sql bis update_8.sql, dann das hier komplett in den Supabase SQL Editor kopieren und auf "Run" tippen.
-- Danach die App einmal öffnen. Deine Daten bleiben, mehrfach ausführen schadet nicht.
--
-- Bisher hat die Datenbank nur angeklingelt, und das iPhone musste erst die App wecken, damit sie den Text holt.
-- Jetzt steckt der Text mit drin, verschlüsselt nach RFC 8291. Lesen kann ihn nur dein Handy, Apple nicht.

alter table public.push_abo add column if not exists p256dh text, add column if not exists auth text;

create or replace function push.b64url_raus(t text) returns bytea language sql immutable strict set search_path = '' as $$
  select decode(translate(t, '-_', '+/') || repeat('=', (4 - length(t) % 4) % 4), 'base64') $$;

-- k * (gx, gy) auf der Kurve P-256, Ergebnis als {x, y}
create or replace function push.malp(k numeric, gx numeric, gy numeric) returns numeric[] language plpgsql immutable strict set search_path = '' as $$
declare
  p constant numeric := 115792089210356248762697446949407573530086143415290314195533631308867097853951;
  x numeric := 0; y numeric := 1; z numeric := 0; s numeric; m numeric; x2 numeric; zz numeric; u numeric; h numeric; r numeric; hh numeric; hhh numeric; v numeric; y2 numeric;
  bits text := ''; n numeric := k; i int;
begin
  while n > 0 loop bits := mod(n, 2)::text || bits; n := div(n, 2); end loop;
  for i in 1..length(bits) loop
    if z <> 0 then
      zz := mod(z * z, p); m := mod(3 * (x - zz) * (x + zz), p); s := mod(4 * x * mod(y * y, p), p);
      x2 := mod(m * m - 2 * s, p); y2 := mod(m * (s - x2) - 8 * mod(y * y, p) * mod(y * y, p), p); z := mod(2 * y * z, p); x := x2; y := y2;
    end if;
    if substr(bits, i, 1) = '1' then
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

-- ---- AES-128-GCM aus dem einfachen AES von pgcrypto
create or replace function push.bits(b bytea) returns bit(128) language sql immutable strict set search_path = '' as $$ select ('x' || encode(b, 'hex'))::bit(128) $$;
create or replace function push.bitbytes(b bit(128)) returns bytea language sql immutable strict set search_path = '' as $$
  select int8send(substring(b from 1 for 64)::bit(64)::bigint) || int8send(substring(b from 65 for 64)::bit(64)::bigint) $$;
create or replace function push.gmal(a bit(128), b bit(128)) returns bit(128) language plpgsql immutable strict set search_path = '' as $$
declare z bit(128) := repeat('0', 128)::bit(128); v bit(128) := b; r constant bit(128) := ('11100001' || repeat('0', 120))::bit(128); i int;
begin
  for i in 0..127 loop
    if get_bit(a, i) = 1 then z := z # v; end if;
    if get_bit(v, 127) = 1 then v := (v >> 1) # r; else v := v >> 1; end if;
  end loop; return z;
end $$;
create or replace function push.gcm(klar bytea, schluessel bytea, nonce bytea) returns bytea language plpgsql immutable strict set search_path = '' as $$
declare n int := length(klar); bl int := (n + 15) / 16; z bytea := ''::bytea; strom bytea; geheim bytea := klar; voll bytea; h bit(128); g bit(128) := repeat('0', 128)::bit(128); i int;
begin
  for i in 1..bl + 1 loop z := z || nonce || int4send(i); end loop; -- Block 1 ist für die Prüfsumme
  strom := extensions.encrypt(z, schluessel, 'aes-ecb/pad:none');
  for i in 0..n - 1 loop geheim := set_byte(geheim, i, get_byte(klar, i) # get_byte(strom, i + 16)); end loop;
  h := push.bits(extensions.encrypt(decode(repeat('00', 16), 'hex'), schluessel, 'aes-ecb/pad:none'));
  voll := geheim || decode(repeat('00', bl * 16 - n), 'hex') || int8send(0) || int8send(n::bigint * 8);
  for i in 0..bl loop g := push.gmal(g # push.bits(substring(voll from i * 16 + 1 for 16)), h); end loop;
  return geheim || push.bitbytes(g # push.bits(substring(strom from 1 for 16)));
end $$;

-- Text für ein bestimmtes Handy verschlüsseln (aes128gcm, RFC 8291)
create or replace function push.huelle(klar text, p256dh text, auth text, d_ numeric default null, salz_ bytea default null) returns bytea language plpgsql volatile set search_path = '' as $$
declare ua bytea := push.b64url_raus(p256dh); d numeric := coalesce(d_, mod(push.zahl(extensions.gen_random_bytes(40)), 115792089210356248762697446949407573529996955224135760342422259061068512044368) + 1);
  salz bytea := coalesce(salz_, extensions.gen_random_bytes(16)); q numeric[]; ich bytea; prk bytea; ikm bytea;
begin
  if length(ua) <> 65 or get_byte(ua, 0) <> 4 then raise exception 'Schlüssel vom Handy passt nicht'; end if;
  q := push.mal(d); ich := '\x04'::bytea || push.bytes32(q[1]) || push.bytes32(q[2]);
  q := push.malp(d, push.zahl(substring(ua from 2 for 32)), push.zahl(substring(ua from 34 for 32)));
  prk := extensions.hmac(push.bytes32(q[1]), push.b64url_raus(auth), 'sha256');
  ikm := extensions.hmac(convert_to('WebPush: info', 'UTF8') || '\x00'::bytea || ua || ich || '\x01'::bytea, prk, 'sha256');
  prk := extensions.hmac(ikm, salz, 'sha256');
  return salz || int4send(4096) || '\x41'::bytea || ich || push.gcm(convert_to(klar, 'UTF8') || '\x02'::bytea,
    substring(extensions.hmac(convert_to('Content-Encoding: aes128gcm', 'UTF8') || '\x0001'::bytea, prk, 'sha256') from 1 for 16),
    substring(extensions.hmac(convert_to('Content-Encoding: nonce', 'UTF8') || '\x0001'::bytea, prk, 'sha256') from 1 for 12));
end $$;

-- So beschrieben zeigt das iPhone die Mitteilung selbst an, ohne die App zu wecken
create or replace function push.nachricht(u uuid) returns text language sql stable set search_path = '' as $$
  select json_build_object('web_push', 8030, 'notification', json_build_object('title', left(l.titel, 120), 'body', left(l.inhalt, 300), 'lang', 'de', 'dir', 'ltr', 'silent', false,
    'navigate', 'https://hauerbebe-cmyk.github.io/dennis-app/' || regexp_replace(l.ziel, '^\./', '')))::text
  from public.push_log l where l.user_id = u and l.am > now() - interval '2 hours' order by l.am desc limit 1 $$;

-- Alle Handys eines Nutzers anklingeln, liefert den besten Status (201 = angenommen, 0 = kein Handy angemeldet)
create or replace function push.klingeln(u uuid) returns int language plpgsql volatile set search_path = '' as $$
declare a record; st int; c text; erg int := 0; k text; n text := push.nachricht(u); koerper bytea; kopf extensions.http_header[];
begin
  begin perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '10000'); perform extensions.http_set_curlopt('CURLOPT_CONNECTTIMEOUT_MS', '6000'); exception when others then null; end;
  select pub into k from public.push_schluessel where id = 1;
  for a in select endpoint, p256dh, auth from public.push_abo where user_id = u loop
    c := null; koerper := null;
    if n is not null and a.p256dh is not null and a.auth is not null then
      begin koerper := push.huelle(n, a.p256dh, a.auth); exception when others then perform push.fehler('Verschlüsseln: ' || sqlerrm); end;
    end if;
    begin
      kopf := array[extensions.http_header('Authorization', 'vapid t=' || push.ausweis(substring(a.endpoint from '^https?://[^/]+')) || ', k=' || k), extensions.http_header('TTL', '7200'), extensions.http_header('Urgency', 'high')];
      if koerper is not null then
        select status, content into st, c from extensions.http(('POST', a.endpoint, kopf || extensions.http_header('Content-Encoding', 'aes128gcm'), 'application/octet-stream', extensions.bytea_to_text(koerper))::extensions.http_request);
      end if;
      if koerper is null or st in (400, 413, 415) then -- ohne Text, die App holt ihn dann selbst
        if koerper is not null then perform push.fehler('Mit Text ' || st || ': ' || coalesce(c, '')); end if;
        select status, content into st, c from extensions.http(('POST', a.endpoint, kopf, 'application/octet-stream', '')::extensions.http_request);
      end if;
    exception when others then st := 599; c := sqlerrm; end;
    if st not between 200 and 299 then perform push.fehler('Push-Dienst ' || st || ': ' || coalesce(c, '')); end if;
    if st in (404, 410) then delete from public.push_abo where endpoint = a.endpoint; end if;
    if erg = 0 or st between 200 and 299 then erg := st; end if;
  end loop;
  return erg;
end $$;

create or replace function public.app_stand() returns int language sql stable security definer set search_path = '' as $$ select 9 $$;
revoke all on function public.app_stand() from public, anon;
grant execute on function public.app_stand() to authenticated;
revoke all on all functions in schema push from public, anon, authenticated;
notify pgrst, 'reload schema';

select 'Fertig. Jetzt die Dennis-App einmal öffnen und unter Erinnerungen die echte Probe starten.' as stand;
