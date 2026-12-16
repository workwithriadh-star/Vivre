import * as Crypto from "expo-crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Conversation, Message } from "./ConversationProvider";

type ConversationRow = {
  id: string;
  kind: "direct" | "group";
  title: string;
  subtitle: string;
  avatar_initials: string;
  avatar_color: string;
  last_message_at: string | null;
};

type MessageRow = {
  id: string;
  conversation_id: string;
  sender_type: "user" | "character" | "system";
  sender_name: string;
  body: string;
  created_at: string;
  metadata?: Record<string, unknown>;
};

function isMessageRow(value: unknown): value is MessageRow {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    typeof row.conversation_id === "string" &&
    (row.sender_type === "user" ||
      row.sender_type === "character" ||
      row.sender_type === "system") &&
    typeof row.sender_name === "string" &&
    typeof row.body === "string" &&
    typeof row.created_at === "string"
  );
}

function mapMessage(row: MessageRow): Message {
  return {
    id: row.id,
    senderId: row.sender_type === "user" ? "user" : row.sender_name.toLowerCase(),
    senderName: row.sender_name,
    senderType: row.sender_type,
    text: row.body,
    createdAt: row.created_at,
    mood: typeof row.metadata?.mood === "string" ? row.metadata.mood : undefined,
  };
}

export type ConversationSnapshot = {
  conversations: Conversation[];
  membershipIds: Record<string, string>;
};

export async function loadConversations(
  client: SupabaseClient,
  userId: string,
): Promise<ConversationSnapshot> {
  const { data: memberships, error: membershipError } = await client
    .from("conversation_members")
    .select("id, conversation_id")
    .eq("user_id", userId);

  if (membershipError) throw membershipError;

  const membershipIds: Record<string, string> = {};
  for (const membership of memberships ?? []) {
    membershipIds[membership.conversation_id] = membership.id;
  }

  const conversationIds = Object.keys(membershipIds);
  if (conversationIds.length === 0) {
    return { conversations: [], membershipIds };
  }

  const { data: conversationRows, error: conversationsError } = await client
    .from("conversations")
    .select(
      "id, kind, title, subtitle, avatar_initials, avatar_color, last_message_at",
    )
    .in("id", conversationIds)
    .order("last_message_at", { ascending: false, nullsFirst: false });

  if (conversationsError) throw conversationsError;

  // Fetch the most recent message window, then restore chronological display order.
  const { data: messageRows, error: messagesError } = await client
    .from("messages")
    .select("id, conversation_id, sender_type, sender_name, body, created_at, metadata")
    .in("conversation_id", conversationIds)
    .order("created_at", { ascending: false })
    .limit(2000);

  if (messagesError) throw messagesError;

  const messagesByConversation = new Map<string, Message[]>();
  for (const row of (messageRows ?? []) as MessageRow[]) {
    const list = messagesByConversation.get(row.conversation_id) ?? [];
    list.push(mapMessage(row));
    messagesByConversation.set(row.conversation_id, list);
  }

  for (const messages of messagesByConversation.values()) {
    messages.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  const conversations = ((conversationRows ?? []) as ConversationRow[]).map(
    (row) => ({
      id: row.id,
      title: row.title,
      subtitle: row.subtitle,
      kind: row.kind,
      initials: row.avatar_initials,
      avatarColor: row.avatar_color,
      unreadCount: 0,
      messages: messagesByConversation.get(row.id) ?? [],
    }),
  );

  return { conversations, membershipIds };
}

export async function sendUserMessage(
  client: SupabaseClient,
  conversationId: string,
  senderMemberId: string,
  text: string,
): Promise<Message> {
  const { data, error } = await client
    .from("messages")
    .insert({
      conversation_id: conversationId,
      sender_member_id: senderMemberId,
      sender_type: "user",
      sender_name: "Vous",
      content_type: "text",
      body: text,
      client_message_id: Crypto.randomUUID(),
    })
    .select("id, conversation_id, sender_type, sender_name, body, created_at, metadata")
    .single();

  if (error) throw error;
  if (!isMessageRow(data)) {
    throw new Error("Le serveur a renvoyé un message illisible.");
  }
  return mapMessage(data);
}

export type CharacterStatusEvent = {
  state: "thinking" | "typing" | "done" | "failed";
  messageId: string;
  displayNames: string[];
};

export function subscribeToConversations(
  client: SupabaseClient,
  conversationIds: string[],
  onMessage: (conversationId: string, message: Message) => void,
  onStatus?: (conversationId: string, status: CharacterStatusEvent) => void,
) {
  let disposed = false;
  const channels: ReturnType<SupabaseClient["channel"]>[] = [];

  void client.realtime.setAuth().then(() => {
    if (disposed) return;

    for (const conversationId of conversationIds) {
      const channel = client
        .channel("conversation:" + conversationId, {
          config: { private: true },
        })
        .on("broadcast", { event: "character_status" }, (event) => {
          const outer = event as Record<string, unknown>;
          const first = outer.payload;
          const nested = first && typeof first === "object"
            ? first as Record<string, unknown>
            : undefined;
          const second = nested?.payload && typeof nested.payload === "object"
            ? nested.payload as Record<string, unknown>
            : undefined;
          const sources = [second, nested, outer].filter(
            (value): value is Record<string, unknown> => Boolean(value) && typeof value === "object",
          );
          const status = sources.find((value) =>
            ["thinking","typing","done","failed"].includes(String(value.state)) &&
            typeof value.message_id === "string"
          );
          if (status && onStatus) {
            onStatus(conversationId, {
              state: status.state as CharacterStatusEvent["state"],
              messageId: status.message_id as string,
              displayNames: Array.isArray(status.display_names)
                ? status.display_names.filter((name): name is string => typeof name === "string")
                : [],
            });
          }
        })
        .on("broadcast", { event: "INSERT" }, (event) => {
          const outer = event as Record<string, unknown>;
          const first = outer.payload;
          const second =
            first && typeof first === "object"
              ? (first as Record<string, unknown>).payload
              : undefined;

          const sources = [outer, first, second].filter(
            (source): source is Record<string, unknown> =>
              Boolean(source) && typeof source === "object",
          );

          for (const source of sources) {
            const candidates = [
              source.new,
              source.record,
              source.payload && typeof source.payload === "object"
                ? (source.payload as Record<string, unknown>).new
                : undefined,
              source.payload && typeof source.payload === "object"
                ? (source.payload as Record<string, unknown>).record
                : undefined,
            ];
            const row = candidates.find(isMessageRow);
            if (row && row.conversation_id === conversationId) {
              onMessage(conversationId, mapMessage(row));
              break;
            }
          }
        })
        .subscribe();

      channels.push(channel);
    }
  });

  return () => {
    disposed = true;
    for (const channel of channels) {
      void client.removeChannel(channel);
    }
  };
}
