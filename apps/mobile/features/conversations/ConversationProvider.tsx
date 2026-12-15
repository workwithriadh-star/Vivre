import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";

export type Message = {
  id: string;
  senderId: string;
  senderName: string;
  senderType: "character" | "user" | "system";
  text: string;
  createdAt: string;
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

type State = {
  conversations: Conversation[];
};

type Action =
  | { type: "send"; conversationId: string; message: Message }
  | { type: "read"; conversationId: string };

const initialState: State = {
  conversations: [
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
  ],
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "send":
      return {
        conversations: state.conversations.map((conversation) =>
          conversation.id === action.conversationId
            ? { ...conversation, messages: [...conversation.messages, action.message], unreadCount: 0 }
            : conversation,
        ),
      };
    case "read":
      return {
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
  sendMessage: (conversationId: string, text: string) => void;
  markRead: (conversationId: string) => void;
};

const ConversationContext = createContext<ConversationContextValue | null>(null);

export function ConversationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const sendMessage = useCallback((conversationId: string, text: string) => {
    const cleanText = text.trim();
    if (!cleanText) return;

    dispatch({
      type: "send",
      conversationId,
      message: {
        id: "local-" + Date.now().toString(),
        senderId: "user",
        senderName: "Vous",
        senderType: "user",
        text: cleanText,
        createdAt: new Date().toISOString(),
      },
    });
  }, []);

  const markRead = useCallback((conversationId: string) => {
    dispatch({ type: "read", conversationId });
  }, []);

  const value = useMemo(
    () => ({ conversations: state.conversations, sendMessage, markRead }),
    [state.conversations, sendMessage, markRead],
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
    return new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(date);
  }
  return "Hier";
}

export function formatMessageTime(isoDate: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(isoDate));
}
