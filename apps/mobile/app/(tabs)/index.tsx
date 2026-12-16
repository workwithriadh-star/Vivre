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
      subtitle="Your people, your conversations."
    >
      <Link href="/plans" asChild>
        <Pressable style={({ pressed }) => [styles.worldCard, pressed && styles.pressed]}>
          <View style={styles.worldCardTop}>
            <Text style={styles.cardEyebrow}>LA VIE DU QUARTIER</Text>
            <Text style={styles.sparkle}>✳</Text>
          </View>
          <Text style={styles.worldTitle}>Vendredi se prépare...</Text>
          <Text style={styles.worldBody}>
            Camille veut réunir tout le monde. Évidemment, chacun a son avis.
          </Text>
          <View style={styles.cardLink}>
            <Text style={styles.cardLinkText}>Voir ce qui se passe</Text>
            <Text style={styles.cardArrow}>↗</Text>
          </View>
        </Pressable>
      </Link>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Vos conversations</Text>
        <Text style={styles.sectionMeta}>
          {unreadCount > 0 ? unreadCount + " non lus" : "Tout est à jour"}
        </Text>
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
          <Text style={styles.errorTitle}>Le quartier est momentanément inaccessible.</Text>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => void refresh()} style={styles.retryButton}>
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
                  pressed && styles.pressedRow,
                ]}
              >
                <View style={styles.avatarWrap}>
                  <CharacterAvatar
                    name={conversation.title}
                    initials={conversation.initials}
                    color={conversation.avatarColor}
                    size={50}
                  />
                  {conversation.kind === "direct" ? <View style={styles.avatarOnline} /> : null}
                </View>
                <View style={styles.conversationBody}>
                  <View style={styles.nameRow}>
                    <Text style={styles.name}>{conversation.title}</Text>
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
              <Text style={styles.emptyTitle}>
                {search ? "Aucune conversation" : "Tout est calme pour le moment"}
              </Text>
              <Text style={styles.emptyText}>
                {search ? "Essayez un autre nom ou un autre mot." : "Les conversations apparaîtront ici."}
              </Text>
            </View>
          ) : null}
        </View>
      )}

      <Text style={styles.footerNote}>
        {isRemote
          ? "Vos conversations sont synchronisées avec votre monde VIVRE."
          : "Mode aperçu · Les messages seront réinitialisés à la fermeture de l’application."}
      </Text>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  worldCard: {
    backgroundColor: colors.forest,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  pressed: { opacity: 0.9 },
  worldCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardEyebrow: {
    color: colors.lime,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  sparkle: { color: colors.lime, fontSize: 22 },
  worldTitle: { color: "#FFFFFF", fontSize: 22, fontWeight: "700" },
  worldBody: { color: "#E3EDE6", fontSize: 13, lineHeight: 20, maxWidth: 300 },
  cardLink: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: spacing.sm,
    backgroundColor: "#FFFFFF",
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  cardLinkText: { color: colors.forest, fontWeight: "700", fontSize: 12 },
  cardArrow: { color: colors.forest, fontWeight: "700" },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  sectionTitle: { color: colors.ink, fontSize: 18, fontWeight: "700" },
  sectionMeta: { color: colors.muted, fontSize: 11 },
  searchBox: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 13,
    borderRadius: 14,
    backgroundColor: "#ECEBE5",
  },
  searchGlyph: { color: colors.secondary, fontSize: 22, lineHeight: 25 },
  searchInput: { flex: 1, color: colors.ink, fontSize: 13, paddingVertical: 9 },
  list: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
  },
  conversation: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  lastConversation: { borderBottomWidth: 0 },
  pressedRow: { opacity: 0.65 },
  avatarWrap: { width: 50, height: 50, position: "relative" },
  avatarOnline: {
    position: "absolute",
    width: 10,
    height: 10,
    right: 0,
    bottom: 0,
    borderRadius: 5,
    backgroundColor: "#6B9A70",
    borderWidth: 2,
    borderColor: colors.surface,
  },
  conversationBody: { flex: 1, gap: 6 },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  name: { color: colors.ink, fontWeight: "700", fontSize: 14 },
  time: { color: colors.muted, fontSize: 10 },
  previewRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  preview: { color: colors.secondary, fontSize: 12, flex: 1 },
  previewUnread: { color: colors.ink, fontWeight: "600" },
  unreadBadge: {
    minWidth: 19,
    height: 19,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: colors.forest,
    alignItems: "center",
    justifyContent: "center",
  },
  unreadCount: { color: "#FFFFFF", fontSize: 10, fontWeight: "700" },
  emptyState: { alignItems: "center", padding: 28, gap: 6 },
  emptyTitle: { color: colors.ink, fontWeight: "700", fontSize: 14 },
  emptyText: { color: colors.secondary, fontSize: 12 },
  statusState: { alignItems: "center", padding: 28, gap: 10 },
  statusText: { color: colors.secondary, fontSize: 12 },
  errorState: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: "center",
    gap: 9,
  },
  errorTitle: { color: colors.ink, fontSize: 14, fontWeight: "700", textAlign: "center" },
  errorText: { color: colors.secondary, fontSize: 11, lineHeight: 17, textAlign: "center" },
  retryButton: {
    backgroundColor: colors.forest,
    borderRadius: radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 9,
    marginTop: 4,
  },
  retryText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  footerNote: { color: colors.muted, fontSize: 10, textAlign: "center" },
});
