-- VIVRE character turn orchestration.
-- AI generation stays in an authenticated Edge Function. Postgres validates and
-- atomically persists character replies; model output never writes to tables.

begin;

create table if not exists app_private.character_turns (
  source_message_id uuid primary key references public.messages (id) on delete cascade,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  world_id uuid not null references public.world_instances (id) on delete cascade,
  requested_by uuid not null references auth.users (id) on delete cascade,
  status text not null check (status in ('processing', 'completed', 'failed')),
  attempts smallint not null default 1 check (attempts between 1 and 3),
  reply_count smallint not null default 0 check (reply_count between 0 and 2),
  model text,
  error_code text,
  created_at timestamptz not null default now(),
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists character_turns_user_created_idx
  on app_private.character_turns (requested_by, created_at desc);

revoke all on app_private.character_turns from public, anon, authenticated;

create or replace function app_private.begin_character_turn(
  p_conversation_id uuid,
  p_source_message_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_world_id uuid;
  v_status text;
  v_attempts smallint;
  v_started_at timestamptz;
  v_inserted integer;
  v_recent_count integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  -- The triggering message must belong to this user in this conversation.
  select c.world_id into v_world_id
  from public.messages m
  join public.conversations c on c.id = m.conversation_id
  join public.conversation_members cm
    on cm.id = m.sender_member_id
   and cm.conversation_id = c.id
   and cm.user_id = v_user_id
   and cm.member_type = 'user'
  where m.id = p_source_message_id
    and m.conversation_id = p_conversation_id
    and m.sender_type = 'user'
  for update of m;

  if v_world_id is null then
    raise exception 'Message is not owned by this user or conversation'
      using errcode = '42501';
  end if;

  insert into app_private.character_turns
    (source_message_id, conversation_id, world_id, requested_by, status)
  values
    (p_source_message_id, p_conversation_id, v_world_id, v_user_id, 'processing')
  on conflict (source_message_id) do nothing;

  get diagnostics v_inserted = row_count;

  if v_inserted = 1 then
    select count(*) into v_recent_count
    from app_private.character_turns t
    where t.requested_by = v_user_id
      and t.created_at > now() - interval '1 hour';

    if v_recent_count > 30 then
      delete from app_private.character_turns
      where source_message_id = p_source_message_id;
      raise exception 'Character reply rate limit reached'
        using errcode = 'P0001';
    end if;

    return jsonb_build_object('status', 'claimed');
  end if;

  select t.status, t.attempts, t.started_at
    into v_status, v_attempts, v_started_at
  from app_private.character_turns t
  where t.source_message_id = p_source_message_id
  for update;

  if v_status = 'completed' then
    return jsonb_build_object('status', 'completed');
  end if;

  if v_status = 'processing'
     and v_started_at > now() - interval '90 seconds' then
    return jsonb_build_object('status', 'processing');
  end if;

  if v_attempts >= 3 then
    return jsonb_build_object('status', 'retry_limit');
  end if;

  update app_private.character_turns
  set status = 'processing',
      attempts = attempts + 1,
      started_at = now(),
      error_code = null
  where source_message_id = p_source_message_id;

  return jsonb_build_object('status', 'claimed');
end;
$$;

create or replace function app_private.complete_character_turn(
  p_source_message_id uuid,
  p_model text,
  p_replies jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_turn app_private.character_turns%rowtype;
  v_kind text;
  v_reply jsonb;
  v_character_id text;
  v_body text;
  v_member_id uuid;
  v_sender_name text;
  v_message_id uuid;
  v_created_at timestamptz;
  v_count integer := 0;
  v_reply_rows jsonb := '[]'::jsonb;
  v_seen text[] := array[]::text[];
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  select * into v_turn
  from app_private.character_turns t
  where t.source_message_id = p_source_message_id
  for update;

  if not found or v_turn.requested_by <> v_user_id then
    raise exception 'Character turn not found'
      using errcode = '42501';
  end if;

  if v_turn.status = 'completed' then
    select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'id', m.id,
          'sender_type', m.sender_type,
          'sender_name', m.sender_name,
          'body', m.body,
          'created_at', m.created_at
        ) order by m.created_at
      ),
      '[]'::jsonb
    ) into v_reply_rows
    from public.messages m
    where m.conversation_id = v_turn.conversation_id
      and m.metadata ->> 'reply_to_message_id' = p_source_message_id::text;

    return jsonb_build_object('status', 'completed', 'replies', v_reply_rows);
  end if;

  if v_turn.status <> 'processing' then
    raise exception 'Character turn is not processing'
      using errcode = 'P0001';
  end if;

  select c.kind into v_kind
  from public.conversations c
  where c.id = v_turn.conversation_id
    and exists (
      select 1
      from public.conversation_members cm
      where cm.conversation_id = c.id
        and cm.user_id = v_user_id
        and cm.member_type = 'user'
    );

  if v_kind is null then
    raise exception 'Conversation membership is no longer valid'
      using errcode = '42501';
  end if;

  if jsonb_typeof(p_replies) <> 'array'
     or jsonb_array_length(p_replies) < 1
     or jsonb_array_length(p_replies) > 2 then
    raise exception 'Invalid character reply payload'
      using errcode = '22023';
  end if;

  if v_kind = 'direct' and jsonb_array_length(p_replies) <> 1 then
    raise exception 'A direct conversation requires exactly one reply'
      using errcode = '22023';
  end if;

  for v_reply in select value from jsonb_array_elements(p_replies)
  loop
    v_character_id := v_reply ->> 'character_id';
    v_body := trim(v_reply ->> 'text');

    if v_character_id is null
       or v_body is null
       or char_length(v_body) not between 1 and 800
       or v_character_id = any(v_seen) then
      raise exception 'Invalid or duplicate character reply'
        using errcode = '22023';
    end if;

    select cm.id, cm.display_name
      into v_member_id, v_sender_name
    from public.conversation_members cm
    join public.world_characters wc
      on wc.id = cm.world_character_id
     and wc.world_id = v_turn.world_id
    join public.character_definitions cd
      on cd.id = wc.character_id
     and cd.is_active = true
    where cm.conversation_id = v_turn.conversation_id
      and cm.member_type = 'character'
      and wc.character_id = v_character_id;

    if v_member_id is null then
      raise exception 'Character is not a participant in this conversation'
        using errcode = '42501';
    end if;

    insert into public.messages (
      conversation_id,
      sender_member_id,
      sender_type,
      sender_name,
      content_type,
      body,
      metadata
    )
    values (
      v_turn.conversation_id,
      v_member_id,
      'character',
      v_sender_name,
      'text',
      v_body,
      jsonb_build_object(
        'reply_to_message_id', p_source_message_id::text,
        'engine_version', 'v1',
        'model', left(coalesce(p_model, 'unknown'), 120)
      )
    )
    returning id, created_at into v_message_id, v_created_at;

    v_reply_rows := v_reply_rows || jsonb_build_array(
      jsonb_build_object(
        'id', v_message_id,
        'sender_type', 'character',
        'sender_name', v_sender_name,
        'body', v_body,
        'created_at', v_created_at
      )
    );

    v_seen := array_append(v_seen, v_character_id);
    v_count := v_count + 1;
    v_member_id := null;
  end loop;

  update app_private.character_turns
  set status = 'completed',
      reply_count = v_count,
      model = left(coalesce(p_model, 'unknown'), 120),
      error_code = null,
      completed_at = now()
  where source_message_id = p_source_message_id;

  return jsonb_build_object('status', 'completed', 'replies', v_reply_rows);
end;
$$;

create or replace function app_private.fail_character_turn(
  p_source_message_id uuid,
  p_error_code text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  update app_private.character_turns
  set status = 'failed',
      error_code = left(coalesce(p_error_code, 'generation_failed'), 60)
  where source_message_id = p_source_message_id
    and requested_by = v_user_id
    and status = 'processing';

  if not found then
    raise exception 'Character turn not found or no longer processing'
      using errcode = '42501';
  end if;
end;
$$;

revoke all on function app_private.begin_character_turn(uuid, uuid) from public, anon;
revoke all on function app_private.complete_character_turn(uuid, text, jsonb) from public, anon;
revoke all on function app_private.fail_character_turn(uuid, text) from public, anon;

grant execute on function app_private.begin_character_turn(uuid, uuid) to authenticated;
grant execute on function app_private.complete_character_turn(uuid, text, jsonb) to authenticated;
grant execute on function app_private.fail_character_turn(uuid, text) to authenticated;

create or replace function public.begin_character_turn(
  p_conversation_id uuid,
  p_source_message_id uuid
)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select app_private.begin_character_turn(p_conversation_id, p_source_message_id);
$$;

create or replace function public.complete_character_turn(
  p_source_message_id uuid,
  p_model text,
  p_replies jsonb
)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select app_private.complete_character_turn(p_source_message_id, p_model, p_replies);
$$;

create or replace function public.fail_character_turn(
  p_source_message_id uuid,
  p_error_code text
)
returns void
language sql
security invoker
set search_path = ''
as $$
  select app_private.fail_character_turn(p_source_message_id, p_error_code);
$$;

revoke all on function public.begin_character_turn(uuid, uuid) from public, anon;
revoke all on function public.complete_character_turn(uuid, text, jsonb) from public, anon;
revoke all on function public.fail_character_turn(uuid, text) from public, anon;

grant execute on function public.begin_character_turn(uuid, uuid) to authenticated;
grant execute on function public.complete_character_turn(uuid, text, jsonb) to authenticated;
grant execute on function public.fail_character_turn(uuid, text) to authenticated;

commit;
