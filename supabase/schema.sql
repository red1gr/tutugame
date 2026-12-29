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
  with check (
    created_by = auth.uid()
    and not is_claimed
    and claimed_by is null
    and points in (10, 25, 50)
  );

-- Claiming, reacting and commenting change other players' rows.
create policy "Signed-in players update quests"
  on public.quests for update to authenticated using (true) with check (true);

create policy "Only the creator deletes a quest"
  on public.quests for delete to authenticated
  using (created_by = auth.uid());

-- Row Level Security decides who may touch a row. This trigger decides what
-- they may change in it.
create or replace function public.guard_quest_update()
returns trigger language plpgsql as $$
declare
  me text := upper(coalesce(
    nullif(auth.jwt() -> 'user_metadata' ->> 'full_name', ''),
    auth.jwt() ->> 'email',
    'AGENT'
  ));
begin
  if (new.id, new.created_by, new.created_at, new.room_code, new.goal,
      new.penalty, new.points, new.difficulty, new.category, new.expires_at)
    is distinct from
     (old.id, old.created_by, old.created_at, old.room_code, old.goal,
      old.penalty, old.points, old.difficulty, old.category, old.expires_at)
     and old.created_by is distinct from auth.uid() then
    raise exception 'Only the creator can edit a mission';
  end if;

  if new.points is distinct from old.points then
    raise exception 'Points are fixed when a mission is created';
  end if;

  if new.is_archived is distinct from old.is_archived
     and old.created_by is distinct from auth.uid()
     and not coalesce(old.expires_at <= now(), false) then
    raise exception 'Only expired missions can be archived';
  end if;

  if old.is_claimed then
    if (new.is_claimed, new.claimed_by, new.duo_partner)
      is distinct from (old.is_claimed, old.claimed_by, old.duo_partner) then
      raise exception 'Mission is already claimed';
    end if;
    if new.partner_confirmed is distinct from old.partner_confirmed
       and old.duo_partner is distinct from me then
      raise exception 'Only the invited partner can confirm';
    end if;
  elsif new.is_claimed then
    if new.claimed_by is distinct from me or new.duo_partner = me then
      raise exception 'Claim missions in your own name';
    end if;
    if new.partner_confirmed and new.duo_partner is not null then
      raise exception 'Only the invited partner can confirm';
    end if;
  elsif (new.claimed_by, new.duo_partner, new.partner_confirmed)
    is distinct from
     (old.claimed_by, old.duo_partner, old.partner_confirmed) then
    raise exception 'Claim the mission first';
  end if;

  return new;
end $$;

drop trigger if exists guard_quest_update on public.quests;
create trigger guard_quest_update
  before update on public.quests
  for each row execute function public.guard_quest_update();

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
