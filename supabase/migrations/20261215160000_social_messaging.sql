-- VIVRE social foundation
-- Isolated Lyon worlds, durable conversations, and member-authorized broadcasts.

begin;

create schema if not exists app_private;
revoke all on schema app_private from public, anon, authenticated;
grant usage on schema app_private to authenticated;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Votre prénom',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_display_name_length
    check (char_length(display_name) between 1 and 40)
);

create table if not exists public.world_instances (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  world_slug text not null default 'lyon-neighbourhood',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.character_definitions (
  id text primary key,
  display_name text not null,
  role text not null,
  initials text not null,
  avatar_color text not null,
  speaking_style jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.world_characters (
  id uuid primary key default gen_random_uuid(),
  world_id uuid not null references public.world_instances (id) on delete cascade,
  character_id text not null references public.character_definitions (id),
  relationship_state jsonb not null default '{}'::jsonb,
  memory_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (world_id, character_id)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  world_id uuid not null references public.world_instances (id) on delete cascade,
  slug text not null,
  kind text not null check (kind in ('direct', 'group')),
  title text not null,
  subtitle text not null default '',
  avatar_initials text not null,
  avatar_color text not null,
  last_message_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (world_id, slug)
);

create table if not exists public.conversation_members (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  member_type text not null check (member_type in ('user', 'character')),
  user_id uuid references auth.users (id) on delete cascade,
  world_character_id uuid references public.world_characters (id) on delete cascade,
  display_name text not null,
  initials text not null,
  avatar_color text not null,
  created_at timestamptz not null default now(),
  constraint conversation_member_identity check (
    (member_type = 'user' and user_id is not null and world_character_id is null)
    or
    (member_type = 'character' and user_id is null and world_character_id is not null)
  ),
  unique (conversation_id, user_id),
  unique (conversation_id, world_character_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_member_id uuid not null references public.conversation_members (id),
  sender_type text not null check (sender_type in ('user', 'character', 'system')),
  sender_name text not null,
  content_type text not null default 'text'
    check (content_type in ('text', 'voice', 'system')),
  body text not null,
  client_message_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint message_body_length check (char_length(body) between 1 and 4000),
  unique (conversation_id, client_message_id)
);

create index if not exists world_characters_world_idx
  on public.world_characters (world_id);
create index if not exists conversations_world_last_message_idx
  on public.conversations (world_id, last_message_at desc nulls last);
create index if not exists conversation_members_user_idx
  on public.conversation_members (user_id, conversation_id)
  where user_id is not null;
create index if not exists messages_conversation_created_idx
  on public.messages (conversation_id, created_at asc);

insert into public.character_definitions
  (id, display_name, role, initials, avatar_color, speaking_style)
values
  ('camille', 'Camille', 'social_connector', 'C', '#F3E3D7',
    '{"register":"casual","pace":"quick","traits":["outgoing","curious","social"]}'::jsonb),
  ('thomas', 'Thomas', 'walking_disaster', 'T', '#DDE9B6',
    '{"register":"very_casual","pace":"variable","traits":["funny","impulsive","chaotic"]}'::jsonb),
  ('sarah', 'Sarah', 'brutally_honest_friend', 'S', '#EAE7F2',
    '{"register":"casual","pace":"direct","traits":["opinionated","honest","debater"]}'::jsonb),
  ('mehdi', 'Mehdi', 'overthinker', 'M', '#DCE8E4',
    '{"register":"casual","pace":"thoughtful","traits":["reflective","curious","nuanced"]}'::jsonb),
  ('ines', 'Inès', 'quiet_observer', 'I', '#F0E4C9',
    '{"register":"casual","pace":"measured","traits":["observant","creative","reserved"]}'::jsonb)
on conflict (id) do nothing;

-- RLS helpers return booleans only, bind all checks to auth.uid(), and live
-- outside the exposed public schema to prevent recursive membership policies.
create or replace function app_private.is_world_owner(p_world_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.world_instances w
    where w.id = p_world_id
      and w.owner_id = (select auth.uid())
  );
$$;

create or replace function app_private.is_conversation_member(p_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null
    and exists (
      select 1
      from public.conversation_members cm
      where cm.conversation_id = p_conversation_id
        and cm.user_id = (select auth.uid())
    );
$$;

revoke all on function app_private.is_world_owner(uuid) from public, anon;
revoke all on function app_private.is_conversation_member(uuid) from public, anon;
grant execute on function app_private.is_world_owner(uuid) to authenticated;
grant execute on function app_private.is_conversation_member(uuid) to authenticated;

-- Idempotently create one independent world and its opening conversations.
-- The owner is taken from the verified JWT, never from a caller-supplied ID.
create or replace function public.initialize_world(p_display_name text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_world_id uuid;
  v_conversation_id uuid;
  v_character_member_id uuid;
  v_world_character_id uuid;
  v_character_name text;
  v_character_initials text;
  v_character_color text;
  v_seed record;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if p_display_name is not null
     and char_length(trim(p_display_name)) > 40 then
    raise exception 'Display name must be 40 characters or fewer'
      using errcode = '22023';
  end if;

  insert into public.profiles (id, display_name)
  values (
    v_user_id,
    coalesce(nullif(trim(p_display_name), ''), 'Votre prénom')
  )
  on conflict (id) do update
    set display_name = coalesce(
      nullif(trim(p_display_name), ''),
      public.profiles.display_name
    ),
    updated_at = now();

  insert into public.world_instances (owner_id)
  values (v_user_id)
  on conflict (owner_id) do update
    set updated_at = now()
  returning id into v_world_id;

  insert into public.world_characters (world_id, character_id)
  select v_world_id, cd.id
  from public.character_definitions cd
  where cd.is_active = true
  on conflict (world_id, character_id) do nothing;

  -- Five one-to-one conversations with an opening message from each character.
  for v_seed in
    select *
    from (values
      ('camille', 'camille', 'Coucou ! Ça va ?'),
      ('thomas', 'thomas', 'Frérot, faut que je te raconte un truc.'),
      ('sarah', 'sarah', 'On n’a pas du tout le même avis sur le dîner, je crois.'),
      ('mehdi', 'mehdi', 'Je me demandais : tu préfères improviser ou tout prévoir ?'),
      ('ines', 'ines', 'Salut ! Je crois qu’on ne s’est pas encore vraiment parlé.')
    ) as seed(slug, character_id, opening_message)
  loop
    insert into public.conversations
      (world_id, slug, kind, title, subtitle, avatar_initials, avatar_color)
    select v_world_id, v_seed.slug, 'direct', cd.display_name,
      'Votre conversation', cd.initials, cd.avatar_color
    from public.character_definitions cd
    where cd.id = v_seed.character_id
    on conflict (world_id, slug) do update
      set title = excluded.title
    returning id into v_conversation_id;

    insert into public.conversation_members
      (conversation_id, member_type, user_id, display_name, initials, avatar_color)
    values (
      v_conversation_id, 'user', v_user_id,
      coalesce(nullif(trim(p_display_name), ''), 'Vous'),
      'VO', '#E5EEE8'
    )
    on conflict (conversation_id, user_id) do nothing;

    select wc.id into v_world_character_id
    from public.world_characters wc
    where wc.world_id = v_world_id
      and wc.character_id = v_seed.character_id;

    select cd.display_name, cd.initials, cd.avatar_color
      into v_character_name, v_character_initials, v_character_color
    from public.character_definitions cd
    where cd.id = v_seed.character_id;

    insert into public.conversation_members
      (conversation_id, member_type, world_character_id, display_name, initials, avatar_color)
    values (
      v_conversation_id, 'character', v_world_character_id,
      v_character_name, v_character_initials, v_character_color
    )
    on conflict (conversation_id, world_character_id) do nothing;

    select cm.id into v_character_member_id
    from public.conversation_members cm
    where cm.conversation_id = v_conversation_id
      and cm.world_character_id = v_world_character_id;

    if not exists (
      select 1 from public.messages m
      where m.conversation_id = v_conversation_id
    ) then
      insert into public.messages
        (conversation_id, sender_member_id, sender_type, sender_name, body)
      values (
        v_conversation_id, v_character_member_id, 'character',
        v_character_name, v_seed.opening_message
      );
    end if;
  end loop;

  -- One group conversation connects the entire cast.
  insert into public.conversations
    (world_id, slug, kind, title, subtitle, avatar_initials, avatar_color)
  values (
    v_world_id, 'les-colocs', 'group', 'Les colocs',
    'Camille, Thomas, Sarah, Mehdi et Inès', 'LC', '#E5EEE8'
  )
  on conflict (world_id, slug) do update
    set title = excluded.title
  returning id into v_conversation_id;

  insert into public.conversation_members
    (conversation_id, member_type, user_id, display_name, initials, avatar_color)
  values (
    v_conversation_id, 'user', v_user_id,
    coalesce(nullif(trim(p_display_name), ''), 'Vous'),
    'VO', '#E5EEE8'
  )
  on conflict (conversation_id, user_id) do nothing;

  for v_seed in
    select cd.id as character_id, cd.display_name, cd.initials, cd.avatar_color
    from public.character_definitions cd
    where cd.is_active = true
    order by case cd.id
      when 'camille' then 1
      when 'thomas' then 2
      when 'sarah' then 3
      when 'mehdi' then 4
      else 5
    end
  loop
    select wc.id into v_world_character_id
    from public.world_characters wc
    where wc.world_id = v_world_id
      and wc.character_id = v_seed.character_id;

    insert into public.conversation_members
      (conversation_id, member_type, world_character_id, display_name, initials, avatar_color)
    values (
      v_conversation_id, 'character', v_world_character_id,
      v_seed.display_name, v_seed.initials, v_seed.avatar_color
    )
    on conflict (conversation_id, world_character_id) do nothing;
  end loop;

  if not exists (
    select 1 from public.messages m
    where m.conversation_id = v_conversation_id
  ) then
    for v_seed in
      select *
      from (values
        ('camille', 'Les gars, on fait quelque chose vendredi ?'),
        ('thomas', 'Je peux pas, j’ai encore fait une connerie au boulot 😭'),
        ('sarah', 'Qu’est-ce que t’as fait cette fois ?'),
        ('mehdi', 'Je propose qu’on commence par écouter sa version des faits.')
      ) as seed(character_id, body)
    loop
      select wc.id into v_world_character_id
      from public.world_characters wc
      where wc.world_id = v_world_id
        and wc.character_id = v_seed.character_id;

      select cm.id, cm.display_name
        into v_character_member_id, v_character_name
      from public.conversation_members cm
      where cm.conversation_id = v_conversation_id
        and cm.world_character_id = v_world_character_id;

      insert into public.messages
        (conversation_id, sender_member_id, sender_type, sender_name, body)
      values (
        v_conversation_id, v_character_member_id, 'character',
        v_character_name, v_seed.body
      );
    end loop;
  end if;

  return v_world_id;
end;
$$;

-- SECURITY DEFINER functions in public are not executable by PUBLIC or anon.
revoke all on function public.initialize_world(text) from public, anon;
grant execute on function public.initialize_world(text) to authenticated;

create or replace function app_private.handle_message_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and new.sender_type = 'user' then
    if not exists (
      select 1
      from public.conversation_members cm
      where cm.id = new.sender_member_id
        and cm.conversation_id = new.conversation_id
        and cm.user_id = (select auth.uid())
    ) then
      raise exception 'Message sender is not a member of this conversation'
        using errcode = '42501';
    end if;
  end if;

  update public.conversations
  set last_message_at = new.created_at,
      updated_at = now()
  where id = new.conversation_id;

  perform realtime.broadcast_changes(
    'conversation:' || new.conversation_id::text,
    tg_op,
    tg_op,
    tg_table_name,
    tg_table_schema,
    new,
    old
  );

  return new;
end;
$$;

revoke all on function app_private.handle_message_insert() from public, anon, authenticated;

drop trigger if exists on_message_inserted on public.messages;
create trigger on_message_inserted
after insert on public.messages
for each row execute function app_private.handle_message_insert();

alter table public.profiles enable row level security;
alter table public.world_instances enable row level security;
alter table public.character_definitions enable row level security;
alter table public.world_characters enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles for select to authenticated
using (id = (select auth.uid()));

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles for insert to authenticated
with check (id = (select auth.uid()));

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

drop policy if exists "world_instances_select_own" on public.world_instances;
create policy "world_instances_select_own"
on public.world_instances for select to authenticated
using (owner_id = (select auth.uid()));

drop policy if exists "character_definitions_select_active" on public.character_definitions;
create policy "character_definitions_select_active"
on public.character_definitions for select to authenticated
using (is_active = true);

drop policy if exists "world_characters_select_own" on public.world_characters;
create policy "world_characters_select_own"
on public.world_characters for select to authenticated
using (app_private.is_world_owner(world_id));

drop policy if exists "conversations_select_member" on public.conversations;
create policy "conversations_select_member"
on public.conversations for select to authenticated
using (app_private.is_conversation_member(id));

drop policy if exists "conversation_members_select_member" on public.conversation_members;
create policy "conversation_members_select_member"
on public.conversation_members for select to authenticated
using (app_private.is_conversation_member(conversation_id));

drop policy if exists "messages_select_member" on public.messages;
create policy "messages_select_member"
on public.messages for select to authenticated
using (app_private.is_conversation_member(conversation_id));

drop policy if exists "messages_insert_own" on public.messages;
create policy "messages_insert_own"
on public.messages for insert to authenticated
with check (
  sender_type = 'user'
  and sender_name = 'Vous'
  and content_type = 'text'
  and exists (
    select 1
    from public.conversation_members cm
    where cm.id = public.messages.sender_member_id
      and cm.conversation_id = public.messages.conversation_id
      and cm.user_id = (select auth.uid())
      and cm.member_type = 'user'
  )
);

-- Explicit grants are required for Data API access to newly created tables.
grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select on public.world_instances to authenticated;
grant select on public.character_definitions to authenticated;
grant select on public.world_characters to authenticated;
grant select on public.conversations to authenticated;
grant select on public.conversation_members to authenticated;
grant select, insert on public.messages to authenticated;

-- Broadcast only to private conversation topics whose user is a member.
drop policy if exists "conversation_members_can_receive_broadcasts"
  on realtime.messages;
create policy "conversation_members_can_receive_broadcasts"
on realtime.messages for select to authenticated
using (
  extension = 'broadcast'
  and app_private.is_conversation_member(
    split_part(realtime.topic(), ':', 2)::uuid
  )
);

commit;
