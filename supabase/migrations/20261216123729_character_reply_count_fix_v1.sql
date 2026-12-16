begin;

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

  select count(distinct m.metadata ->> 'character_id') into v_reply_count
  from public.messages m
  where m.conversation_id = v_turn.conversation_id
    and m.metadata ->> 'reply_to_message_id' = p_source_message_id::text
    and m.metadata ? 'character_id';

  update app_private.character_turns set status='completed',
    reply_count=least(v_reply_count,2)::smallint, model=left(coalesce(p_model,'unknown'),120),
    error_code=null, completed_at=now()
  where source_message_id=p_source_message_id;
  return jsonb_build_object('status','completed','reply_count',least(v_reply_count,2));
end;
$$;

commit;