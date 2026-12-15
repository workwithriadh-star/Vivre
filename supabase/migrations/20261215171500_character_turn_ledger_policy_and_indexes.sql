-- Close the linter gaps without granting client access to the internal ledger.
begin;

drop policy if exists character_turns_no_direct_client_access
  on app_private.character_turns;

create policy character_turns_no_direct_client_access
on app_private.character_turns
for all to authenticated
using (false)
with check (false);

create index if not exists character_turns_conversation_created_idx
  on app_private.character_turns (conversation_id, created_at desc);

create index if not exists character_turns_world_idx
  on app_private.character_turns (world_id);

commit;
