import { useEffect, useRef, useState, type ComponentRef } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import {
  formatMessageTime,
  useConversations,
  type Conversation,
  type Message,
} from "../../features/conversations/ConversationProvider";
import { colors, radius, spacing } from "../../theme/tokens";
import { CharacterAvatar } from "../../components/CharacterAvatar";

function Avatar({ conversation, size = 42 }: { conversation: Conversation; size?: number }) {
  return (
    <CharacterAvatar
      name={conversation.title}
      initials={conversation.initials}
      color={conversation.avatarColor}
      size={size}
    />
  );
}

const moodBubbleColors: Record<string, string> = {
  happy: "#F1F3E9",
  excited: "#F6EBDD",
  amused: "#F1ECF6",
  curious: "#EAF1F4",
  thoughtful: "#EEF0ED",
  tired: "#EFEFEA",
  sad: "#EAF0F8",
  irritated: "#F6E9E7",
  worried: "#F1EDF0",
};

function MessageBubble({ message, group }: { message: Message; group: boolean }) {
  if (message.senderType === "system") {
    return (
      <View style={styles.systemWrap}>
        <Text style={styles.systemText}>{message.text}</Text>
      </View>
    );
  }

  const ownMessage = message.senderType === "user";
  const moodColor = message.mood ? moodBubbleColors[message.mood] : undefined;

  return (
    <View style={[styles.messageRow, ownMessage ? styles.ownRow : styles.otherRow]}>
      {!ownMessage ? (
        <View style={styles.messageAvatar}>
          <CharacterAvatar
            name={message.senderName}
            initials={message.senderName.slice(0, 1)}
            size={30}
          />
        </View>
      ) : null}
      <View style={[styles.messageColumn, ownMessage ? styles.ownColumn : styles.otherColumn]}>
        {group && !ownMessage ? (
          <Text style={styles.senderName}>{message.senderName}</Text>
        ) : null}
        <View
          style={[
            styles.bubble,
            ownMessage ? styles.ownBubble : styles.otherBubble,
            !ownMessage && moodColor ? { backgroundColor: moodColor } : null,
          ]}
        >
          <Text style={[styles.messageText, ownMessage && styles.ownMessageText]}>
            {message.text}
          </Text>
        </View>
        <Text style={[styles.messageTime, ownMessage && styles.ownTime]}>
          {formatMessageTime(message.createdAt)}
        </Text>
      </View>
    </View>
  );
}

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    conversations,
    sendMessage,
    markRead,
    isLoading,
    error: conversationError,
    refresh,
    replyJobs,
    retryCharacterReply,
  } = useConversations();
  const conversation = conversations.find((item) => item.id === id);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    if (conversation) markRead(conversation.id);
  }, [conversation?.id, markRead]);

  if (!conversation) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.missingState}>
          {isLoading ? (
            <ActivityIndicator color={colors.forest} />
          ) : (
            <>
              <Text style={styles.missingTitle}>
                {conversationError ? "Impossible de charger la conversation" : "Conversation introuvable"}
              </Text>
              {conversationError ? (
                <Text style={styles.missingText}>{conversationError}</Text>
              ) : null}
              <Pressable
                onPress={() => (conversationError ? void refresh() : router.back())}
                style={styles.backButton}
              >
                <Text style={styles.backButtonText}>
                  {conversationError ? "Réessayer" : "Retour"}
                </Text>
              </Pressable>
            </>
          )}
        </View>
      </SafeAreaView>
    );
  }

  const conversationId = conversation.id;
  const groupSubtitle =
    conversation.kind === "group"
      ? "Groupe · " + conversation.subtitle
      : conversation.subtitle;
  const replyJob = replyJobs[conversation.id];
  const typingNames = replyJob?.characterNames ?? [];
  const typingLabel = replyJob?.phase === "typing"
    ? (typingNames.length > 1
        ? typingNames.join(" et ") + " écrivent…"
        : (typingNames[0] ?? conversation.title) + " écrit…")
    : (conversation.kind === "group" ? "Ils réfléchissent…" : conversation.title + " réfléchit…");

  async function handleSend() {
    const cleanDraft = draft.trim();
    if (!cleanDraft || sending) return;

    setSending(true);
    setSendError(null);
    try {
      await sendMessage(conversationId, cleanDraft);
      setDraft("");
      requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
    } catch (error) {
      setSendError(
        error instanceof Error
          ? error.message
          : "Le message n’a pas pu être envoyé. Réessaie.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <Stack.Screen
        options={{
          headerShown: false,
          animation: "slide_from_right",
          gestureEnabled: true,
        }}
      />
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 4 : 0}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Retour aux messages"
            hitSlop={10}
            style={styles.backHit}
          >
            <Text style={styles.backGlyph}>‹</Text>
          </Pressable>
          <Avatar conversation={conversation} size={42} />
          <View style={styles.headerCopy}>
            <Text style={styles.headerTitle}>{conversation.title}</Text>
            <Text numberOfLines={1} style={styles.headerSubtitle}>
              {groupSubtitle}
            </Text>
          </View>
          <View style={styles.headerLocation}>
            <Text style={styles.headerLocationText}>Lyon</Text>
          </View>
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.messages}
          contentContainerStyle={styles.messagesContent}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
        >
          <View style={styles.dayMarker}>
            <Text style={styles.dayMarkerText}>AUJOURD’HUI</Text>
          </View>
          {conversation.messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              group={conversation.kind === "group"}
            />
          ))}
          {replyJob?.status === "pending" ? (
            <View style={styles.typingRow}>
              <CharacterAvatar
                name={typingNames[0] ?? conversation.title}
                initials={typingNames[0]?.slice(0, 1) ?? conversation.initials}
                color={conversation.avatarColor}
                size={30}
              />
              <View style={styles.typingBubble}>
                <Text style={styles.typingDots}>•••</Text>
              </View>
              <Text style={styles.typingLabel}>{typingLabel}</Text>
            </View>
          ) : null}
        </ScrollView>

        <View style={styles.composerArea}>
          {sendError ? <Text style={styles.sendError}>{sendError}</Text> : null}
          {replyJob?.status === "failed" ? (
            <View style={styles.replyErrorRow}>
              <Text style={styles.replyErrorText}>
                Ton message est envoyé, mais le personnage n’a pas pu répondre.
              </Text>
              <Pressable
                onPress={() => void retryCharacterReply(conversation.id)}
                accessibilityRole="button"
                accessibilityLabel="Réessayer la réponse du personnage"
                style={styles.retryReplyButton}
              >
                <Text style={styles.retryReplyText}>Réessayer</Text>
              </Pressable>
            </View>
          ) : null}
          <View style={styles.composer}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Écris un message..."
              placeholderTextColor={colors.muted}
              clearButtonMode="while-editing"
              multiline
              maxLength={2000}
              textAlignVertical="center"
              returnKeyType="default"
              style={styles.input}
              accessibilityLabel="Écrire un message"
              editable={!sending}
            />
            <Pressable
              onPress={() => void handleSend()}
              disabled={!draft.trim() || sending}
              accessibilityRole="button"
              accessibilityLabel="Envoyer le message"
              style={({ pressed }) => [
                styles.sendButton,
                (!draft.trim() || sending) && styles.sendDisabled,
                pressed && draft.trim() && !sending && styles.sendPressed,
              ]}
            >
              {sending ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.sendGlyph}>↑</Text>
              )}
            </Pressable>
          </View>
          <Text style={styles.composerCaption}>
            {sending ? "Envoi en cours..." : "Écris naturellement. On est entre amis."}
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.paper },
  keyboardView: { flex: 1 },
  header: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    gap: 10,
    backgroundColor: colors.paper,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  backHit: { width: 30, alignItems: "flex-start", justifyContent: "center" },
  backGlyph: { fontSize: 38, lineHeight: 42, color: colors.ink, fontWeight: "300" },
  headerCopy: { flex: 1, gap: 3 },
  headerTitle: { color: colors.ink, fontSize: 16, fontWeight: "600", letterSpacing: -0.2 },
  headerSubtitle: { color: colors.secondary, fontSize: 11 },
  headerLocation: { paddingHorizontal: 10, paddingVertical: 6, backgroundColor: "#EDECE6", borderRadius: radius.pill },
  headerLocationText: { color: colors.secondary, fontSize: 10, fontWeight: "600" },
  messages: { flex: 1 },
  messagesContent: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xl, gap: 13 },
  dayMarker: { alignSelf: "center", backgroundColor: "#EDECE6", borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6, marginBottom: 5 },
  dayMarkerText: { color: colors.muted, fontSize: 9, letterSpacing: 1.2, fontWeight: "700" },
  messageRow: { width: "100%", flexDirection: "row", gap: 8, alignItems: "flex-end" },
  messageAvatar: { width: 30, height: 30, marginBottom: 17 },
  ownRow: { justifyContent: "flex-end" },
  otherRow: { justifyContent: "flex-start" },
  messageColumn: { maxWidth: "80%", gap: 4 },
  ownColumn: { alignItems: "flex-end" },
  otherColumn: { alignItems: "flex-start" },
  senderName: { color: colors.forest, fontWeight: "700", fontSize: 11, marginLeft: 4, marginBottom: 1 },
  bubble: { borderRadius: 15, paddingHorizontal: 15, paddingVertical: 11 },
  ownBubble: { backgroundColor: colors.forest, borderBottomRightRadius: 5 },
  otherBubble: { backgroundColor: "#EFEEE8", borderBottomLeftRadius: 5 },
  messageText: { color: colors.ink, fontSize: 14, lineHeight: 22 },
  ownMessageText: { color: "#FFFFFF" },
  messageTime: { color: colors.muted, fontSize: 9, paddingHorizontal: 4 },
  ownTime: { textAlign: "right" },
  systemWrap: { alignSelf: "center", paddingHorizontal: 12, paddingVertical: 7, backgroundColor: "#EDECE6", borderRadius: radius.pill },
  systemText: { color: colors.secondary, fontSize: 11 },
  composerArea: { paddingHorizontal: spacing.md, paddingTop: 10, paddingBottom: 5, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, backgroundColor: colors.paper },
  composer: { minHeight: 52, flexDirection: "row", alignItems: "flex-end", gap: 8, backgroundColor: colors.surface, borderRadius: 15, paddingLeft: 15, paddingRight: 7, paddingVertical: 6, borderWidth: 1, borderColor: colors.line },
  input: { flex: 1, color: colors.ink, fontSize: 14, lineHeight: 20, maxHeight: 110, paddingTop: 9, paddingBottom: 8 },
  sendButton: { width: 38, height: 38, alignItems: "center", justifyContent: "center", backgroundColor: colors.forest, borderRadius: 12 },
  sendDisabled: { backgroundColor: "#D7DDD7" },
  sendPressed: { opacity: 0.75 },
  sendGlyph: { color: "#FFFFFF", fontWeight: "800", fontSize: 22, lineHeight: 25 },
  composerCaption: { textAlign: "center", color: colors.muted, fontSize: 10, marginTop: 7 },
  typingRow: { width: "100%", flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 3 },
  typingBubble: { minWidth: 52, height: 34, paddingHorizontal: 13, alignItems: "center", justifyContent: "center", backgroundColor: colors.surface, borderRadius: 17, borderBottomLeftRadius: 5 },
  typingDots: { color: colors.secondary, fontSize: 17, letterSpacing: 2, lineHeight: 20 },
  typingLabel: { color: colors.secondary, fontSize: 11, fontStyle: "italic" },
  replyErrorRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  replyErrorText: { flex: 1, color: colors.danger, fontSize: 11, lineHeight: 16 },
  retryReplyButton: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 14, backgroundColor: "#E5EEE8" },
  retryReplyText: { color: colors.forest, fontSize: 11, fontWeight: "700" },
  sendError: { color: colors.danger, fontSize: 11, lineHeight: 16, marginBottom: 7 },
  missingState: { flex: 1, alignItems: "center", justifyContent: "center", gap: 15, padding: spacing.xl },
  missingTitle: { color: colors.ink, fontWeight: "700", fontSize: 18, textAlign: "center" },
  missingText: { color: colors.secondary, fontSize: 12, textAlign: "center" },
  backButton: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: colors.forest },
  backButtonText: { color: "#FFFFFF", fontWeight: "700" },
});
