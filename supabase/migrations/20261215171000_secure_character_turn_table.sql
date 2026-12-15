-- Defense in depth for the internal AI turn ledger and public RPC boundary.
begin;

alter table app_private.character_turns enable row level security;
revoke all on app_private.character_turns from public, anon, authenticated;

create or replace function public.complete_character_turn(
  p_source_message_id uuid,
  p_model text,
  p_replies jsonb
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if p_replies is null or jsonb_typeof(p_replies) is distinct from 'array' then
    raise exception 'Character replies must be a JSON array'
      using errcode = '22023';
  end if;

  if jsonb_array_length(p_replies) < 1
     or jsonb_array_length(p_replies) > 2 then
    raise exception 'Character replies must contain one or two items'
      using errcode = '22023';
  end if;

  return app_private.complete_character_turn(
    p_source_message_id,
    p_model,
    p_replies
  );
end;
$$;

revoke all on function public.complete_character_turn(uuid, text, jsonb)
  from public, anon;
grant execute on function public.complete_character_turn(uuid, text, jsonb)
  to authenticated;

commit;
