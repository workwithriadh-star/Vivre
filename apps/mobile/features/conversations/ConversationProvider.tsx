import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import { useAuth } from "../auth/AuthProvider";
import { getSupabaseClient } from "../../lib/supabase";
import {
  loadConversations,
  sendUserMessage,
  subscribeToConversations,
} from "./conversationRepository";

export type Message = {
  id: string;
  senderId: string;
  senderName: string;
  senderType: "character" | "user" | "system";
  text: string;
  createdAt: string;
  mood?: string;
};

export type Conversation = {
  id: string;
  title: string;
  subtitle: string;
  kind: "direct" | "group";
  initials: string;
  avatarColor: string;
  unreadCount: number;
  messages: Message[];
};

type ReplyJob = {
  messageId: string;
  status: "pending" | "failed";
  phase?: "thinking" | "typing";
  characterNames?: string[];
};

type State = {
  conversations: Conversation[];
  isLoading: boolean;
  isRemote: boolean;
  error: string | null;
  replyJobs: Record<string, ReplyJob>;
};

type Action =
  | { type: "demo" }
  | { type: "remote_loading" }
  | { type: "loaded"; conversations: Conversation[] }
  | { type: "failed"; error: string }
  | { type: "reply_pending"; conversationId: string; messageId: string }
  | { type: "reply_status"; conversationId: string; messageId: string; phase: "thinking" | "typing"; characterNames: string[] }
  | { type: "reply_failed"; conversationId: string; messageId: string }
  | { type: "reply_done"; conversationId: string; messageId: string }
  | { type: "send"; conversationId: string; message: Message }
  | { type: "receive"; conversationId: string; message: Message }
  | { type: "read"; conversationId: string };

const demoConversations: Conversation[] = [
  {
    id: "camille",
    title: "Camille",
    subtitle: "En ligne récemment",
    kind: "direct",
    initials: "C",
    avatarColor: "#F3E3D7",
    unreadCount: 1,
    messages: [
      { id: "c1", senderId: "camille", senderName: "Camille", senderType: "character", text: "Coucou ! Ça va ?", createdAt: "2026-12-15T09:02:00.000Z" },
      { id: "c2", senderId: "user", senderName: "Vous", senderType: "user", text: "Ça va et toi ?", createdAt: "2026-12-15T09:08:00.000Z" },
      { id: "c3", senderId: "camille", senderName: "Camille", senderType: "character", text: "Très bien ! Dis, on fait quelque chose vendredi ?", createdAt: "2026-12-15T10:15:00.000Z" },
      { id: "c4", senderId: "camille", senderName: "Camille", senderType: "character", text: "J'avais envie d'organiser un dîner avec tout le monde.", createdAt: "2026-12-15T10:16:00.000Z" },
    ],
  },
  {
    id: "thomas",
    title: "Thomas",
    subtitle: "A envoyé un message",
    kind: "direct",
    initials: "T",
    avatarColor: "#DDE9B6",
    unreadCount: 1,
    messages: [
      { id: "t1", senderId: "thomas", senderName: "Thomas", senderType: "character", text: "Frérot, faut que je te raconte un truc.", createdAt: "2026-12-15T09:18:00.000Z" },
      { id: "t2", senderId: "user", senderName: "Vous", senderType: "user", text: "Qu'est-ce que t'as encore fait ? 😂", createdAt: "2026-12-15T09:20:00.000Z" },
      { id: "t3", senderId: "thomas", senderName: "Thomas", senderType: "character", text: "J'ai envoyé un message à mon patron qui était destiné à mon meilleur pote...", createdAt: "2026-12-15T09:21:00.000Z" },
    ],
  },
  {
    id: "sarah",
    title: "Sarah",
    subtitle: "Toujours aussi franche",
    kind: "direct",
    initials: "S",
    avatarColor: "#EAE7F2",
    unreadCount: 0,
    messages: [
      { id: "s1", senderId: "user", senderName: "Vous", senderType: "user", text: "Je pense qu'on devrait choisir un endroit simple pour vendredi.", createdAt: "2026-12-14T18:12:00.000Z" },
      { id: "s2", senderId: "sarah", senderName: "Sarah", senderType: "character", text: "Je suis pas du tout d'accord avec toi. Si on sort, autant choisir un endroit sympa.", createdAt: "2026-12-14T18:14:00.000Z" },
    ],
  },
  {
    id: "colocs",
    title: "Les colocs",
    subtitle: "Camille, Thomas, Sarah et Mehdi",
    kind: "group",
    initials: "LC",
    avatarColor: "#E5EEE8",
    unreadCount: 2,
    messages: [
      { id: "g1", senderId: "camille", senderName: "Camille", senderType: "character", text: "Les gars, on fait quelque chose vendredi ?", createdAt: "2026-12-15T08:52:00.000Z" },
      { id: "g2", senderId: "thomas", senderName: "Thomas", senderType: "character", text: "Je peux pas, j'ai encore fait une connerie au boulot 😭", createdAt: "2026-12-15T08:54:00.000Z" },
      { id: "g3", senderId: "sarah", senderName: "Sarah", senderType: "character", text: "Qu'est-ce que t'as fait cette fois ?", createdAt: "2026-12-15T08:55:00.000Z" },
      { id: "g4", senderId: "mehdi", senderName: "Mehdi", senderType: "character", text: "Je propose qu'on commence par écouter sa version des faits.", createdAt: "2026-12-15T08:56:00.000Z" },
    ],
  },
];

const initialState: State = {
  conversations: demoConversations,
  isLoading: false,
  isRemote: false,
  error: null,
  replyJobs: {},
};

function sortByLatest(conversations: Conversation[]) {
  return [...conversations].sort((a, b) => {
    const aTime = a.messages[a.messages.length - 1]?.createdAt ?? "";
    const bTime = b.messages[b.messages.length - 1]?.createdAt ?? "";
    return bTime.localeCompare(aTime);
  });
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "demo":
      return initialState;
    case "remote_loading":
      return {
        conversations: [],
        isLoading: true,
        isRemote: true,
        error: null,
        replyJobs: {},
      };
    case "loaded":
      return {
        conversations: sortByLatest(action.conversations),
        isLoading: false,
        isRemote: true,
        error: null,
        replyJobs: {},
      };
    case "failed":
      return {
        conversations: [],
        isLoading: false,
        isRemote: true,
        error: action.error,
        replyJobs: {},
      };
    case "reply_pending":
      return {
        ...state,
        replyJobs: {
          ...state.replyJobs,
          [action.conversationId]: { messageId: action.messageId, status: "pending", phase: "thinking", characterNames: [] },
        },
      };
    case "reply_status": {
      const current = state.replyJobs[action.conversationId];
      if (!current || current.messageId !== action.messageId || current.status !== "pending") return state;
      return {
        ...state,
        replyJobs: {
          ...state.replyJobs,
          [action.conversationId]: {
            ...current,
            phase: action.phase,
            characterNames: action.characterNames,
          },
        },
      };
    }
    case "reply_failed":
      return {
        ...state,
        replyJobs: {
          ...state.replyJobs,
          [action.conversationId]: { messageId: action.messageId, status: "failed" },
        },
      };
    case "reply_done": {
      const current = state.replyJobs[action.conversationId];
      if (!current || current.messageId !== action.messageId) return state;
      const replyJobs = { ...state.replyJobs };
      delete replyJobs[action.conversationId];
      return { ...state, replyJobs };
    }
    case "send":
    case "receive": {
      const conversations = state.conversations.map((conversation) => {
        if (conversation.id !== action.conversationId) return conversation;
        if (conversation.messages.some((message) => message.id === action.message.id)) {
          return conversation;
        }
        return {
          ...conversation,
          messages: [...conversation.messages, action.message],
          unreadCount:
            action.type === "receive" && action.message.senderType !== "user"
              ? conversation.unreadCount + 1
              : 0,
        };
      });
      return { ...state, conversations: sortByLatest(conversations) };
    }
    case "read":
      return {
        ...state,
        conversations: state.conversations.map((conversation) =>
          conversation.id === action.conversationId
            ? { ...conversation, unreadCount: 0 }
            : conversation,
        ),
      };
    default:
      return state;
  }
}

type ConversationContextValue = {
  conversations: Conversation[];
  isLoading: boolean;
  isRemote: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  sendMessage: (conversationId: string, text: string) => Promise<void>;
  replyJobs: Record<string, ReplyJob>;
  retryCharacterReply: (conversationId: string) => Promise<void>;
  markRead: (conversationId: string) => void;
};

const ConversationContext = createContext<ConversationContextValue | null>(null);

export function ConversationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { configured, session } = useAuth();
  const membershipIds = useRef<Record<string, string>>({});

  const refresh = useCallback(async () => {
    const client = getSupabaseClient();
    if (!configured || !session || !client) {
      membershipIds.current = {};
      dispatch({ type: "demo" });
      return;
    }

    dispatch({ type: "remote_loading" });

    try {
      const displayName =
        typeof session.user.user_metadata?.display_name === "string"
          ? session.user.user_metadata.display_name
          : null;
      const { error: initializeError } = await client.rpc("initialize_world", {
        p_display_name: displayName,
      });
      if (initializeError) throw initializeError;

      const snapshot = await loadConversations(client, session.user.id);
      membershipIds.current = snapshot.membershipIds;
      dispatch({ type: "loaded", conversations: snapshot.conversations });
    } catch (error) {
      membershipIds.current = {};
      dispatch({
        type: "failed",
        error: error instanceof Error ? error.message : "Impossible de charger les conversations.",
      });
    }
  }, [configured, session?.user.id]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const conversationIds = useMemo(
    () => state.conversations.map((conversation) => conversation.id).join("|"),
    [state.conversations],
  );

  useEffect(() => {
    const client = getSupabaseClient();
    if (!state.isRemote || !session || !client || !conversationIds) return;

    return subscribeToConversations(
      client,
      conversationIds.split("|"),
      (conversationId, message) => {
        dispatch({ type: "receive", conversationId, message });
      },
      (conversationId, status) => {
        if (status.state === "thinking" || status.state === "typing") {
          dispatch({
            type: "reply_status",
            conversationId,
            messageId: status.messageId,
            phase: status.state,
            characterNames: status.displayNames,
          });
        } else if (status.state === "done") {
          dispatch({ type: "reply_done", conversationId, messageId: status.messageId });
        } else if (status.state === "failed") {
          dispatch({ type: "reply_failed", conversationId, messageId: status.messageId });
        }
      },
    );
  }, [state.isRemote, session?.user.id, conversationIds]);

  const requestCharacterReply = useCallback(
    async (conversationId: string, messageId: string) => {
      const client = getSupabaseClient();
      if (!state.isRemote || !client) return;

      dispatch({ type: "reply_pending", conversationId, messageId });
      try {
        const { data, error } = await client.functions.invoke("character-reply", {
          body: { conversation_id: conversationId, message_id: messageId },
        });
        if (error) throw error;

        const result = data as {
          status?: string;
          replies?: Array<{
            id?: string;
            sender_type?: string;
            sender_name?: string;
            body?: string;
            created_at?: string;
          }>;
        } | null;

        if (result?.status === "accepted" || result?.status === "processing") {
          // Realtime clears the indicator. This is a last-resort guard if a
          // transient status event is lost on a mobile connection.
          setTimeout(() => {
            dispatch({ type: "reply_done", conversationId, messageId });
          }, 90000);
          return;
        }

        if (result?.status === "completed" && Array.isArray(result.replies)) {
          for (const reply of result.replies) {
            if (
              typeof reply.id !== "string" ||
              reply.sender_type !== "character" ||
              typeof reply.sender_name !== "string" ||
              typeof reply.body !== "string" ||
              typeof reply.created_at !== "string"
            ) continue;

            dispatch({
              type: "receive",
              conversationId,
              message: {
                id: reply.id,
                senderId: reply.sender_name.toLowerCase(),
                senderName: reply.sender_name,
                senderType: "character",
                text: reply.body,
                createdAt: reply.created_at,
              },
            });
          }
        }

        // A concurrent request may already own this turn. Its successful
        // response will arrive through the private Realtime subscription.
        dispatch({ type: "reply_done", conversationId, messageId });
      } catch (error) {
        console.warn(
          "VIVRE character reply failed:",
          error instanceof Error ? error.message : "unknown_error",
        );
        dispatch({ type: "reply_failed", conversationId, messageId });
      }
    },
    [state.isRemote],
  );

  const sendMessage = useCallback(
    async (conversationId: string, text: string) => {
      const cleanText = text.trim();
      if (!cleanText) return;

      const client = getSupabaseClient();
      if (state.isRemote && session && client) {
        const senderMemberId = membershipIds.current[conversationId];
        if (!senderMemberId) {
          throw new Error("Vous n’êtes pas membre de cette conversation.");
        }

        const message = await sendUserMessage(
          client,
          conversationId,
          senderMemberId,
          cleanText,
        );
        dispatch({ type: "send", conversationId, message });
        // Persist first, then let generation continue independently so the
        // composer clears immediately while the chat shows its reply state.
        void requestCharacterReply(conversationId, message.id);
        return;
      }

      dispatch({
        type: "send",
        conversationId,
        message: {
          id: "local-" + Date.now().toString() + "-" + Math.random().toString(36).slice(2, 7),
          senderId: "user",
          senderName: "Vous",
          senderType: "user",
          text: cleanText,
          createdAt: new Date().toISOString(),
        },
      });
    },
    [session?.user.id, state.isRemote, requestCharacterReply],
  );

  const retryCharacterReply = useCallback(
    async (conversationId: string) => {
      const job = state.replyJobs[conversationId];
      if (!job || job.status !== "failed") return;
      await requestCharacterReply(conversationId, job.messageId);
    },
    [state.replyJobs, requestCharacterReply],
  );

  const markRead = useCallback((conversationId: string) => {
    dispatch({ type: "read", conversationId });
  }, []);

  const value = useMemo(
    () => ({
      conversations: state.conversations,
      isLoading: state.isLoading,
      isRemote: state.isRemote,
      error: state.error,
      refresh,
      sendMessage,
      replyJobs: state.replyJobs,
      retryCharacterReply,
      markRead,
    }),
    [state, refresh, sendMessage, retryCharacterReply, markRead],
  );

  return (
    <ConversationContext.Provider value={value}>
      {children}
    </ConversationContext.Provider>
  );
}

export function useConversations() {
  const context = useContext(ConversationContext);
  if (!context) {
    throw new Error("useConversations must be used inside ConversationProvider");
  }
  return context;
}

export function getConversationPreview(conversation: Conversation) {
  const latest = conversation.messages[conversation.messages.length - 1];
  if (!latest) return "Commencer la conversation";
  if (latest.senderType === "user") return "Vous : " + latest.text;
  if (conversation.kind === "group") return latest.senderName + " : " + latest.text;
  return latest.text;
}

export function getConversationTime(conversation: Conversation) {
  const latest = conversation.messages[conversation.messages.length - 1];
  if (!latest) return "";
  const date = new Date(latest.createdAt);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return new Intl.DateTimeFormat("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }
  return "Hier";
}

export function formatMessageTime(isoDate: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(isoDate));
}
