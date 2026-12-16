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
  const { conversations, isLoading, isRemote, error, refresh } = useConversations();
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
      eyebrow="VIVRE · LYON"
      title="Discussions"
      subtitle="Retrouvez votre cercle et reprenez le fil."
    >
      <View style={styles.topLine}>
        <Text style={styles.sectionTitle}>Vos conversations</Text>
        {unreadCount > 0 ? (
          <View style={styles.unreadSummary}>
            <View style={styles.unreadSummaryDot} />
            <Text style={styles.unreadSummaryText}>{unreadCount} non lu{unreadCount > 1 ? "s" : ""}</Text>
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
          placeholder="Rechercher une personne..."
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
          <Pressable onPress={() => void refresh()} style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
            <Text style={styles.retryText}>Réessayer</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.list}>
          {filteredConversations.map((conversation) => {
            const unread = conversation.unreadCount > 0;
            return (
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
                    unread && styles.conversationUnread,
                    pressed && styles.pressedRow,
                  ]}
                >
                  <View style={styles.avatarWrap}>
                    <CharacterAvatar
                      name={conversation.title}
                      initials={conversation.initials}
                      color={conversation.avatarColor}
                      size={58}
                    />
                    {unread ? <View style={styles.avatarUnreadDot} /> : null}
                  </View>

                  <View style={styles.conversationBody}>
                    <View style={styles.nameRow}>
                      <Text numberOfLines={1} style={[styles.name, unread && styles.nameUnread]}>
                        {conversation.title}
                      </Text>
                      <Text style={[styles.time, unread && styles.timeUnread]}>
                        {getConversationTime(conversation)}
                      </Text>
                    </View>
                    <View style={styles.previewRow}>
                      <Text
                        numberOfLines={2}
                        style={[styles.preview, unread && styles.previewUnread]}
                      >
                        {getConversationPreview(conversation)}
                      </Text>
                      {unread ? (
                        <View style={styles.unreadBadge}>
                          <Text style={styles.unreadCount}>{conversation.unreadCount}</Text>
                        </View>
                      ) : null}
                    </View>
                    {conversation.kind === "group" ? (
                      <Text style={styles.groupLabel}>CONVERSATION DE GROUPE</Text>
                    ) : null}
                  </View>
                  <Text style={styles.rowArrow}>›</Text>
                </Pressable>
              </Link>
            );
          })}
          {filteredConversations.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.stateIcon}>✳</Text>
              <Text style={styles.emptyTitle}>
                {search ? "Aucune conversation trouvée" : "Tout est calme pour le moment"}
              </Text>
              <Text style={styles.emptyText}>
                {search ? "Essayez un autre nom ou un autre mot." : "Les conversations apparaîtront ici."}
              </Text>
            </View>
          ) : null}
        </View>
      )}

      <Link href="/world/plans" asChild>
        <Pressable accessibilityRole="link" style={({ pressed }) => [styles.worldLink, pressed && styles.pressed]}>
          <View style={styles.worldLinkIcon}><Text style={styles.worldLinkGlyph}>✦</Text></View>
          <View style={styles.worldLinkCopy}>
            <Text style={styles.worldLinkTitle}>La vie du quartier</Text>
            <Text style={styles.worldLinkSubtitle}>Vos plans et invitations</Text>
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
  topLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    marginTop: 2,
  },
  sectionTitle: { color: colors.ink, fontSize: 16, fontWeight: "750", letterSpacing: -0.25 },
  sectionMeta: { color: colors.muted, fontSize: 11 },
  unreadSummary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: "#EEE9FA",
  },
  unreadSummaryDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.forest },
  unreadSummaryText: { color: colors.forest, fontSize: 10, fontWeight: "700" },
  searchBox: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    backgroundColor: "#FFFCFF",
    borderWidth: 1,
    borderColor: "#E9E2EF",
  },
  searchGlyph: { color: colors.secondary, fontSize: 23, lineHeight: 26 },
  searchInput: { flex: 1, color: colors.ink, fontSize: 13, paddingVertical: 10 },
  list: { gap: 10 },
  conversation: {
    minHeight: 92,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    paddingHorizontal: 13,
    paddingVertical: 13,
    borderRadius: 21,
    backgroundColor: "#FFFCFF",
    borderWidth: 1,
    borderColor: "#EEE8F1",
  },
  conversationUnread: {
    backgroundColor: "#F5F0FB",
    borderColor: "#E7DFF4",
  },
  pressedRow: { opacity: 0.72, transform: [{ scale: 0.992 }] },
  pressed: { opacity: 0.75 },
  avatarWrap: { width: 58, height: 58, position: "relative" },
  avatarUnreadDot: {
    position: "absolute",
    right: 0,
    bottom: 1,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#58C978",
    borderWidth: 2,
    borderColor: "#FFFCFF",
  },
  conversationBody: { flex: 1, minWidth: 0, gap: 5 },
  nameRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  name: { color: colors.ink, fontWeight: "650", fontSize: 15, flexShrink: 1 },
  nameUnread: { fontWeight: "800" },
  time: { color: colors.muted, fontSize: 10 },
  timeUnread: { color: colors.forest, fontWeight: "700" },
  previewRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  preview: { color: colors.secondary, fontSize: 12, lineHeight: 17, flex: 1 },
  previewUnread: { color: colors.ink, fontWeight: "600" },
  unreadBadge: {
    minWidth: 21,
    height: 21,
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: colors.forest,
    alignItems: "center",
    justifyContent: "center",
  },
  unreadCount: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  groupLabel: { color: colors.muted, fontSize: 8, fontWeight: "800", letterSpacing: 1 },
  rowArrow: { color: "#B4A9C3", fontSize: 24, marginLeft: 1 },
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
  retryButton: { backgroundColor: colors.forest, borderRadius: radius.pill, paddingHorizontal: 18, paddingVertical: 10, marginTop: 4 },
  retryText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  worldLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 18,
    backgroundColor: "#EEE9FA",
  },
  worldLinkIcon: { width: 32, height: 32, alignItems: "center", justifyContent: "center", borderRadius: 16, backgroundColor: "#DED5F1" },
  worldLinkGlyph: { color: colors.forest, fontSize: 17 },
  worldLinkCopy: { flex: 1, gap: 2 },
  worldLinkTitle: { color: colors.ink, fontSize: 12, fontWeight: "700" },
  worldLinkSubtitle: { color: colors.secondary, fontSize: 10 },
  worldLinkArrow: { color: colors.forest, fontSize: 17, fontWeight: "700" },
  footerNote: { color: colors.muted, fontSize: 9, textAlign: "center", lineHeight: 14 },
});
