import { useMemo, useState } from "react";
import { Link } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { ScreenShell } from "../../components/ScreenShell";
import { CharacterAvatar } from "../../components/CharacterAvatar";
import {
  getConversationPreview,
  getConversationTime,
  useConversations,
} from "../../features/conversations/ConversationProvider";
import { colors, radius, spacing } from "../../theme/tokens";

export default function InboxScreen() {
  const {
    conversations,
    isLoading,
    isRemote,
    error,
    refresh,
  } = useConversations();
  const [search, setSearch] = useState("");

  const filteredConversations = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr");
    if (!query) return conversations;
    return conversations.filter((conversation) =>
      (conversation.title + " " + conversation.subtitle + " " + getConversationPreview(conversation))
        .toLocaleLowerCase("fr")
        .includes(query),
    );
  }, [conversations, search]);

  const unreadCount = conversations.reduce(
    (total, conversation) => total + conversation.unreadCount,
    0,
  );

  return (
    <ScreenShell
      eyebrow="LYON · FRANCE"
      title="Messages"
      subtitle="Retrouvez votre cercle."
    >
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Conversations</Text>
        {unreadCount > 0 ? (
          <View style={styles.unreadSummary}>
            <View style={styles.unreadSummaryDot} />
            <Text style={styles.unreadSummaryText}>
              {unreadCount} non lu{unreadCount > 1 ? "s" : ""}
            </Text>
          </View>
        ) : (
          <Text style={styles.sectionMeta}>Tout est à jour</Text>
        )}
      </View>

      <View style={styles.searchBox}>
        <Text style={styles.searchGlyph}>⌕</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher une conversation"
          placeholderTextColor={colors.muted}
          clearButtonMode="while-editing"
          returnKeyType="search"
          style={styles.searchInput}
          accessibilityLabel="Rechercher une conversation"
        />
      </View>

      {isLoading ? (
        <View style={styles.statusState}>
          <ActivityIndicator color={colors.forest} />
          <Text style={styles.statusText}>On retrouve vos conversations...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorState}>
          <Text style={styles.stateIcon}>⌁</Text>
          <Text style={styles.errorTitle}>Le quartier est momentanément inaccessible.</Text>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable
            onPress={() => void refresh()}
            style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
          >
            <Text style={styles.retryText}>Réessayer</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.list}>
          {filteredConversations.map((conversation, index) => (
            <Link
              key={conversation.id}
              href={{ pathname: "/conversation/[id]", params: { id: conversation.id } }}
              asChild
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={"Ouvrir la conversation " + conversation.title}
                style={({ pressed }) => [
                  styles.conversation,
                  index === filteredConversations.length - 1 && styles.lastConversation,
                  conversation.unreadCount > 0 && styles.conversationUnread,
                  pressed && styles.pressedRow,
                ]}
              >
                <View style={styles.avatarWrap}>
                  <CharacterAvatar
                    name={conversation.title}
                    initials={conversation.initials}
                    color={conversation.avatarColor}
                    size={52}
                  />
                </View>
                <View style={styles.conversationBody}>
                  <View style={styles.nameRow}>
                    <Text
                      numberOfLines={1}
                      style={[styles.name, conversation.unreadCount > 0 && styles.nameUnread]}
                    >
                      {conversation.title}
                    </Text>
                    <Text style={styles.time}>{getConversationTime(conversation)}</Text>
                  </View>
                  <View style={styles.previewRow}>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.preview,
                        conversation.unreadCount > 0 && styles.previewUnread,
                      ]}
                    >
                      {getConversationPreview(conversation)}
                    </Text>
                    {conversation.unreadCount > 0 ? (
                      <View style={styles.unreadBadge}>
                        <Text style={styles.unreadCount}>{conversation.unreadCount}</Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </Pressable>
            </Link>
          ))}
          {filteredConversations.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.stateIcon}>✳</Text>
              <Text style={styles.emptyTitle}>
                {search ? "Aucune conversation trouvée" : "Tout est calme pour le moment"}
              </Text>
              <Text style={styles.emptyText}>
                {search
                  ? "Essayez un autre nom ou un autre mot."
                  : "Les conversations apparaîtront ici."}
              </Text>
            </View>
          ) : null}
        </View>
      )}

      <Link href="/world/plans" asChild>
        <Pressable
          accessibilityRole="link"
          style={({ pressed }) => [styles.worldLink, pressed && styles.pressed]}
        >
          <View style={styles.worldLinkIcon}>
            <Text style={styles.worldLinkGlyph}>◎</Text>
          </View>
          <View style={styles.worldLinkCopy}>
            <Text style={styles.worldLinkTitle}>La vie du quartier</Text>
            <Text style={styles.worldLinkSubtitle}>Retrouvez vos plans et invitations</Text>
          </View>
          <Text style={styles.worldLinkArrow}>↗</Text>
        </Pressable>
      </Link>

      <Text style={styles.footerNote}>
        {isRemote
          ? "Vos conversations sont synchronisées avec votre monde VIVRE."
          : "Mode aperçu · Les messages seront réinitialisés à la fermeture de l’application."}
      </Text>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  sectionTitle: { color: colors.ink, fontSize: 18, fontWeight: "700", letterSpacing: -0.3 },
  sectionMeta: { color: colors.muted, fontSize: 11 },
  unreadSummary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.forestSoft,
  },
  unreadSummaryDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.forest },
  unreadSummaryText: { color: colors.forest, fontSize: 10, fontWeight: "700" },
  searchBox: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 15,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  searchGlyph: { color: colors.secondary, fontSize: 23, lineHeight: 26 },
  searchInput: { flex: 1, color: colors.ink, fontSize: 13, paddingVertical: 10 },
  list: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  conversation: {
    minHeight: 80,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  conversationUnread: {
    backgroundColor: "#FBFCFA",
  },
  lastConversation: { borderBottomWidth: 0 },
  pressedRow: { opacity: 0.65 },
  pressed: { opacity: 0.75 },
  avatarWrap: { width: 52, height: 52, position: "relative" },
  conversationBody: { flex: 1, gap: 7 },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  name: { color: colors.ink, fontWeight: "600", fontSize: 14, flexShrink: 1 },
  nameUnread: { fontWeight: "800" },
  time: { color: colors.muted, fontSize: 10 },
  previewRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  preview: { color: colors.secondary, fontSize: 12, flex: 1 },
  previewUnread: { color: colors.ink, fontWeight: "600" },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: colors.forest,
    alignItems: "center",
    justifyContent: "center",
  },
  unreadCount: { color: "#FFFFFF", fontSize: 10, fontWeight: "700" },
  emptyState: { alignItems: "center", paddingHorizontal: 22, paddingVertical: 34, gap: 8 },
  stateIcon: { color: colors.forest, fontSize: 25, marginBottom: 3 },
  emptyTitle: { color: colors.ink, fontWeight: "700", fontSize: 14, textAlign: "center" },
  emptyText: { color: colors.secondary, fontSize: 12, textAlign: "center", lineHeight: 18 },
  statusState: { alignItems: "center", padding: 30, gap: 10 },
  statusText: { color: colors.secondary, fontSize: 12 },
  errorState: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    alignItems: "center",
    gap: 9,
  },
  errorTitle: { color: colors.ink, fontSize: 14, fontWeight: "700", textAlign: "center" },
  errorText: { color: colors.secondary, fontSize: 11, lineHeight: 17, textAlign: "center" },
  retryButton: {
    backgroundColor: colors.forest,
    borderRadius: radius.pill,
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginTop: 4,
  },
  retryText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  worldLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.forestSoft,
  },
  worldLinkIcon: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  worldLinkGlyph: { color: colors.forest, fontSize: 18 },
  worldLinkCopy: { flex: 1, gap: 2 },
  worldLinkTitle: { color: colors.forest, fontSize: 12, fontWeight: "700" },
  worldLinkSubtitle: { color: colors.secondary, fontSize: 10 },
  worldLinkArrow: { color: colors.forest, fontSize: 17, fontWeight: "700" },
  footerNote: { color: colors.muted, fontSize: 10, textAlign: "center", lineHeight: 15 },
});
