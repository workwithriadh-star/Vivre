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
          <Avatar conversation={conversation} size={62} />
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
    minHeight: 104,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    gap: 10,
    backgroundColor: "#EAE4F4",
  },
  backHit: { width: 34, height: 42, alignItems: "center", justifyContent: "center", borderRadius: 21, backgroundColor: "rgba(255,255,255,0.62)" },
  backGlyph: { fontSize: 38, lineHeight: 42, color: colors.ink, fontWeight: "300" },
  headerCopy: { flex: 1, gap: 3 },
  headerTitle: { color: colors.ink, fontSize: 21, fontWeight: "700", letterSpacing: -0.4 },
  headerSubtitle: { color: colors.secondary, fontSize: 13 },
  headerLocation: { paddingHorizontal: 11, paddingVertical: 7, backgroundColor: "rgba(255,255,255,0.68)", borderRadius: radius.pill },
  headerLocationText: { color: colors.secondary, fontSize: 11, fontWeight: "600" },
  messages: { flex: 1 },
  messagesContent: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xl, gap: 15 },
  dayMarker: { alignSelf: "center", backgroundColor: "#EDECE6", borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6, marginBottom: 5 },
  dayMarkerText: { color: colors.muted, fontSize: 9, letterSpacing: 1.2, fontWeight: "700" },
  messageRow: { width: "100%", flexDirection: "row", gap: 8, alignItems: "flex-end" },
  messageAvatar: { width: 36, height: 36, marginBottom: 18 },
  ownRow: { justifyContent: "flex-end" },
  otherRow: { justifyContent: "flex-start" },
  messageColumn: { maxWidth: "82%", gap: 4 },
  ownColumn: { alignItems: "flex-end" },
  otherColumn: { alignItems: "flex-start" },
  senderName: { color: colors.forest, fontWeight: "700", fontSize: 11, marginLeft: 4, marginBottom: 1 },
  bubble: { borderRadius: 24, paddingHorizontal: 18, paddingVertical: 13 },
  ownBubble: { backgroundColor: "#6049C8", borderBottomRightRadius: 9 },
  otherBubble: { backgroundColor: "#FFFCFF", borderBottomLeftRadius: 9 },
  messageText: { color: "#211C35", fontSize: 16, lineHeight: 24 },
  ownMessageText: { color: "#FFFFFF" },
  messageTime: { color: "#96909E", fontSize: 10, paddingHorizontal: 4 },
  ownTime: { textAlign: "right" },
  systemWrap: { alignSelf: "center", paddingHorizontal: 12, paddingVertical: 7, backgroundColor: "#EDECE6", borderRadius: radius.pill },
  systemText: { color: colors.secondary, fontSize: 11 },
  composerArea: { paddingHorizontal: spacing.md, paddingTop: 12, paddingBottom: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "#EAE4EC", backgroundColor: "#FFFCFF" },
  composer: { minHeight: 54, flexDirection: "row", alignItems: "flex-end", gap: 8, backgroundColor: "#F7F3F7", borderRadius: 28, paddingLeft: 18, paddingRight: 7, paddingVertical: 6, borderWidth: 1, borderColor: "#E4DDE8" },
  input: { flex: 1, color: colors.ink, fontSize: 15, lineHeight: 21, maxHeight: 110, paddingTop: 9, paddingBottom: 8 },
  sendButton: { width: 48, height: 48, alignItems: "center", justifyContent: "center", backgroundColor: "#6049C8", borderRadius: 24 },
  sendDisabled: { backgroundColor: "#CFC6E8" },
  sendPressed: { opacity: 0.75 },
  sendGlyph: { color: "#FFFFFF", fontWeight: "800", fontSize: 23, lineHeight: 26 },
  composerCaption: { textAlign: "center", color: colors.muted, fontSize: 10, marginTop: 7 },
  typingRow: { width: "100%", flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 3 },
  typingBubble: { minWidth: 52, height: 36, paddingHorizontal: 13, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFCFF", borderRadius: 18, borderBottomLeftRadius: 6 },
  typingDots: { color: colors.secondary, fontSize: 17, letterSpacing: 2, lineHeight: 20 },
  typingLabel: { color: colors.secondary, fontSize: 11, fontStyle: "italic" },
  replyErrorRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  replyErrorText: { flex: 1, color: colors.danger, fontSize: 11, lineHeight: 16 },
  retryReplyButton: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 14, backgroundColor: "#EEE9FA" },
  retryReplyText: { color: colors.forest, fontSize: 11, fontWeight: "700" },
  sendError: { color: colors.danger, fontSize: 11, lineHeight: 16, marginBottom: 7 },
  missingState: { flex: 1, alignItems: "center", justifyContent: "center", gap: 15, padding: spacing.xl },
  missingTitle: { color: colors.ink, fontWeight: "700", fontSize: 18, textAlign: "center" },
  missingText: { color: colors.secondary, fontSize: 12, textAlign: "center" },
  backButton: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: "#6049C8" },
  backButtonText: { color: "#FFFFFF", fontWeight: "700" },
});
