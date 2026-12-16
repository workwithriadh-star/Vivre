begin;

create or replace function app_private.deliver_character_message(
  p_source_message_id uuid, p_character_id text, p_body text, p_mood text, p_sequence smallint
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_turn app_private.character_turns%rowtype;
  v_member_id uuid;
  v_sender_name text;
  v_message_id uuid;
  v_created_at timestamptz;
  v_existing jsonb;
begin
  if v_user_id is null then raise exception 'Authentication required' using errcode = '28000'; end if;
  select * into v_turn from app_private.character_turns t
  where t.source_message_id = p_source_message_id for update;
  if not found or v_turn.requested_by <> v_user_id then
    raise exception 'Character turn not found' using errcode = '42501';
  end if;
  if v_turn.status <> 'processing' then
    raise exception 'Character turn is not processing' using errcode = 'P0001';
  end if;
  if p_sequence not between 1 and 3 or p_character_id is null or p_body is null
     or char_length(trim(p_body)) not between 1 and 800
     or p_mood not in ('happy','excited','amused','curious','neutral','thoughtful','tired','sad','irritated','worried') then
    raise exception 'Invalid character message' using errcode = '22023';
  end if;

  select jsonb_build_object('id',m.id,'sender_type',m.sender_type,'sender_name',m.sender_name,
    'body',m.body,'created_at',m.created_at,'metadata',m.metadata)
  into v_existing
  from public.messages m
  where m.conversation_id = v_turn.conversation_id
    and m.metadata ->> 'reply_to_message_id' = p_source_message_id::text
    and m.metadata ->> 'character_id' = p_character_id
    and (m.metadata ->> 'sequence')::integer = p_sequence
  limit 1;
  if v_existing is not null then return v_existing; end if;

  select cm.id, cm.display_name into v_member_id, v_sender_name
  from public.conversation_members cm
  join public.world_characters wc on wc.id = cm.world_character_id and wc.world_id = v_turn.world_id
  join public.character_definitions cd on cd.id = wc.character_id and cd.is_active = true
  where cm.conversation_id = v_turn.conversation_id
    and cm.member_type = 'character' and wc.character_id = p_character_id;
  if v_member_id is null then
    raise exception 'Character is not a participant in this conversation' using errcode = '42501';
  end if;

  insert into public.messages(conversation_id,sender_member_id,sender_type,sender_name,content_type,body,metadata)
  values (v_turn.conversation_id,v_member_id,'character',v_sender_name,'text',trim(p_body),
    jsonb_build_object('reply_to_message_id',p_source_message_id::text,'character_id',p_character_id,
      'engine_version','v2','mood',p_mood,'sequence',p_sequence))
  returning id,created_at into v_message_id,v_created_at;

  return jsonb_build_object('id',v_message_id,'sender_type','character','sender_name',v_sender_name,
    'body',trim(p_body),'created_at',v_created_at,
    'metadata',jsonb_build_object('reply_to_message_id',p_source_message_id::text,'character_id',p_character_id,
      'engine_version','v2','mood',p_mood,'sequence',p_sequence));
end;
$$;

create or replace function app_private.finish_character_turn(p_source_message_id uuid,p_model text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_turn app_private.character_turns%rowtype;
  v_reply_count integer;
begin
  if v_user_id is null then raise exception 'Authentication required' using errcode = '28000'; end if;
  select * into v_turn from app_private.character_turns t
  where t.source_message_id = p_source_message_id for update;
  if not found or v_turn.requested_by <> v_user_id then
    raise exception 'Character turn not found' using errcode = '42501';
  end if;
  if v_turn.status = 'completed' then
    return jsonb_build_object('status','completed','reply_count',v_turn.reply_count);
  end if;
  if v_turn.status <> 'processing' then
    raise exception 'Character turn is not processing' using errcode = 'P0001';
  end if;
  select count(*) into v_reply_count from public.messages m
  where m.conversation_id = v_turn.conversation_id
    and m.metadata ->> 'reply_to_message_id' = p_source_message_id::text;
  update app_private.character_turns set status='completed',
    reply_count=least(v_reply_count,2)::smallint, model=left(coalesce(p_model,'unknown'),120),
    error_code=null, completed_at=now()
  where source_message_id=p_source_message_id;
  return jsonb_build_object('status','completed','reply_count',least(v_reply_count,2));
end;
$$;

revoke all on function app_private.deliver_character_message(uuid,text,text,text,smallint) from public,anon,authenticated;
revoke all on function app_private.finish_character_turn(uuid,text) from public,anon,authenticated;
grant execute on function app_private.deliver_character_message(uuid,text,text,text,smallint) to authenticated;
grant execute on function app_private.finish_character_turn(uuid,text) to authenticated;

create or replace function public.deliver_character_message(
  p_source_message_id uuid,p_character_id text,p_body text,p_mood text,p_sequence smallint
)
returns jsonb language sql security invoker set search_path = ''
as $$ select app_private.deliver_character_message(p_source_message_id,p_character_id,p_body,p_mood,p_sequence); $$;

create or replace function public.finish_character_turn(p_source_message_id uuid,p_model text)
returns jsonb language sql security invoker set search_path = ''
as $$ select app_private.finish_character_turn(p_source_message_id,p_model); $$;

revoke all on function public.deliver_character_message(uuid,text,text,text,smallint) from public,anon;
revoke all on function public.finish_character_turn(uuid,text) from public,anon;
grant execute on function public.deliver_character_message(uuid,text,text,text,smallint) to authenticated;
grant execute on function public.finish_character_turn(uuid,text) to authenticated;

commit;