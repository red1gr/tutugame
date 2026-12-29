-- Database setup for TUTUGAME. Run in the Supabase SQL Editor.
-- Safe to run again. It replaces every policy on public.quests.

create table if not exists public.quests (
  id uuid primary key default gen_random_uuid()
);

alter table public.quests
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists created_by uuid default auth.uid(),
  add column if not exists goal text,
  add column if not exists penalty text,
  add column if not exists room_code text,
  add column if not exists is_claimed boolean not null default false,
  add column if not exists claimed_by text,
  add column if not exists claimant_avatar text,
  add column if not exists difficulty text,
  add column if not exists category text,
  add column if not exists expires_at timestamptz,
  add column if not exists points integer,
  add column if not exists duo_partner text,
  add column if not exists partner_confirmed boolean,
  add column if not exists reactions jsonb default '{}'::jsonb,
  add column if not exists comments jsonb default '[]'::jsonb,
  add column if not exists is_archived boolean default false;

create index if not exists quests_room_idx
  on public.quests (room_code, created_at desc);

alter table public.quests enable row level security;

do $$
declare p record;
begin
  for p in select policyname from pg_policies
    where schemaname = 'public' and tablename = 'quests'
  loop
    execute format('drop policy %I on public.quests', p.policyname);
  end loop;
end $$;

create policy "Signed-in players read quests"
  on public.quests for select to authenticated using (true);

create policy "Players create their own quests"
  on public.quests for insert to authenticated
  with check (created_by = auth.uid());

-- Claiming, reacting and commenting change other players' rows.
create policy "Signed-in players update quests"
  on public.quests for update to authenticated using (true) with check (true);

create policy "Only the creator deletes a quest"
  on public.quests for delete to authenticated
  using (created_by = auth.uid());

-- Live updates
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public' and tablename = 'quests'
  ) then
    alter publication supabase_realtime add table public.quests;
  end if;
end $$;
