-- Keep the privileged initializer out of the exposed public API schema.
-- The public RPC becomes a SECURITY INVOKER wrapper; the private implementation
-- remains callable only by authenticated users through the wrapper.
begin;

alter function public.initialize_world(text) set schema app_private;
grant execute on function app_private.initialize_world(text) to authenticated;

create or replace function public.initialize_world(p_display_name text default null)
returns uuid
language sql
security invoker
set search_path = ''
as $$
  select app_private.initialize_world(p_display_name);
$$;

revoke all on function public.initialize_world(text) from public, anon;
grant execute on function public.initialize_world(text) to authenticated;

-- Cover foreign-key lookups used when deleting or joining related records.
create index if not exists conversation_members_world_character_id_idx
  on public.conversation_members (world_character_id);

create index if not exists messages_sender_member_id_idx
  on public.messages (sender_member_id);

create index if not exists world_characters_character_id_idx
  on public.world_characters (character_id);

commit;
