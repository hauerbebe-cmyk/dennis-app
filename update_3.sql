-- Update 3: Mein Veedel (Habits, Journal, Routinen, Avatar).
-- Einmal komplett in den Supabase SQL Editor kopieren und auf "Run" tippen.
-- Legt nur Neues an. An deinen bisherigen Daten ändert sich nichts, mehrfach ausführen schadet nicht.

-- Alles Kleine: Avatar, Habits, Routinen, Listen, Münzen ...
create table if not exists public.veedel_state (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  key text not null,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

-- Habits: wie oft an welchem Tag
create table if not exists public.habit_log (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  habit_id text not null,
  date date not null,
  n int not null default 1,
  updated_at timestamptz not null default now(),
  primary key (user_id, habit_id, date)
);

-- Journal
create table if not exists public.journal (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id bigint not null,
  date date not null,
  typ text not null,              -- morgen, abend, frei, gut
  mood int check (mood between 0 and 4),
  frage text not null default '',
  text text not null default '',
  tags jsonb not null default '[]',
  gut text not null default '',
  foto boolean not null default false,
  zeit text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Jeder Login sieht nur seine eigenen Zeilen, ohne Login sieht man gar nichts
do $$
declare t text;
begin
  foreach t in array array['veedel_state','habit_log','journal'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "nur meine" on public.%I', t);
    execute format('create policy "nur meine" on public.%I for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- Privater Speicher für Journal-Fotos
insert into storage.buckets (id, name, public) values ('journal', 'journal', false)
on conflict (id) do update set public = false;
drop policy if exists "journal nur meine" on storage.objects;
create policy "journal nur meine" on storage.objects for all to authenticated
  using (bucket_id = 'journal' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'journal' and (storage.foldername(name))[1] = (select auth.uid())::text);

notify pgrst, 'reload schema';
