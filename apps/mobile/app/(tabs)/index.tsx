import { useMemo, useState } from "react";
import { Link } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CharacterAvatar } from "../../components/CharacterAvatar";
import { getConversationPreview, getConversationTime, useConversations } from "../../features/conversations/ConversationProvider";
import { colors } from "../../theme/tokens";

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

  const unreadCount = conversations.reduce((total, conversation) => total + conversation.unreadCount, 0);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>Messages</Text>
          <Text style={styles.headerMeta}>
            {conversations.length} conversation{conversations.length === 1 ? "" : "s"}
          </Text>
        </View>

        <View style={styles.searchBox}>
          <Text style={styles.searchGlyph}>⌕</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher une conversation..."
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
          <View style={styles.listPanel}>
            {filteredConversations.map((conversation, index) => {
              const unread = conversation.unreadCount > 0;
              const isCamille = conversation.title.toLocaleLowerCase("fr") === "camille";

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
                      index > 0 && styles.conversationDivider,
                      pressed && styles.pressedRow,
                    ]}
                  >
                    <View style={styles.avatarWrap}>
                      <CharacterAvatar
                        name={conversation.title}
                        initials={conversation.initials}
                        color={conversation.avatarColor}
                        size={60}
                      />
                    </View>

                    <View style={styles.conversationBody}>
                      <Text numberOfLines={1} style={[styles.name, unread && styles.nameUnread]}>
                        {conversation.title}
                      </Text>
                      <View style={styles.previewRow}>
                        <Text numberOfLines={1} style={[styles.preview, unread && styles.previewUnread]}>
                          {getConversationPreview(conversation)}
                        </Text>
                        {unread ? (
                          <View style={styles.unreadBadge}>
                            <Text style={styles.unreadCount}>{conversation.unreadCount}</Text>
                          </View>
                        ) : null}
                      </View>
                      {conversation.kind === "group" ? (
                        <Text numberOfLines={1} style={styles.groupLabel}>
                          {conversation.subtitle}
                        </Text>
                      ) : null}
                    </View>

                    <View style={styles.trailingMeta}>
                      <Text style={[styles.time, unread && styles.timeUnread]}>
                        {getConversationTime(conversation)}
                      </Text>
                      {isCamille ? <Text style={styles.onlinePill}>Online</Text> : null}
                    </View>
                  </Pressable>
                </Link>
              );
            })}

            {filteredConversations.length === 0 ? (
              <View style={styles.emptyState}>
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
          <Pressable accessibilityRole="link" style={styles.worldLink}>
            <View style={styles.worldLinkIcon}>
              <Text style={styles.worldLinkGlyph}>✦</Text>
            </View>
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
        {unreadCount > 0 ? <Text accessibilityLabel={unreadCount + " messages non lus"} style={styles.srOnly} /> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: 22, paddingTop: 20, paddingBottom: 30, gap: 16 },
  header: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", paddingBottom: 2 },
  title: { color: colors.ink, fontSize: 30, lineHeight: 37, fontWeight: "800", letterSpacing: -0.9 },
  headerMeta: { color: colors.muted, fontSize: 11, fontWeight: "500" },
  searchBox: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 15,
    borderRadius: 15,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  searchGlyph: { color: colors.secondary, fontSize: 22, lineHeight: 25 },
  searchInput: { flex: 1, color: colors.ink, fontSize: 13, paddingVertical: 9 },
  listPanel: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 2,
    overflow: "hidden",
  },
  conversation: {
    minHeight: 94,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 13,
  },
  conversationDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  pressedRow: { opacity: 0.62 },
  avatarWrap: { width: 60, height: 60 },
  conversationBody: { flex: 1, minWidth: 0, gap: 5 },
  name: { color: colors.ink, fontWeight: "700", fontSize: 16, lineHeight: 21 },
  nameUnread: { fontWeight: "800" },
  trailingMeta: { alignSelf: "stretch", alignItems: "flex-end", justifyContent: "flex-start", gap: 9, paddingTop: 7, minWidth: 52 },
  time: { color: "#A29BAB", fontSize: 11 },
  timeUnread: { color: "#6049C8", fontWeight: "700" },
  onlinePill: {
    color: "#279B5A",
    backgroundColor: "#E8F7EE",
    overflow: "hidden",
    borderRadius: 14,
    paddingHorizontal: 9,
    paddingVertical: 4,
    fontSize: 10,
    fontWeight: "700",
  },
  previewRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  preview: { color: colors.secondary, fontSize: 12, lineHeight: 17, flex: 1 },
  previewUnread: { color: "#332B47", fontWeight: "600" },
  unreadBadge: {
    minWidth: 19,
    height: 19,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: "#6049C8",
    alignItems: "center",
    justifyContent: "center",
  },
  unreadCount: { color: "#FFFFFF", fontSize: 9, fontWeight: "800" },
  groupLabel: { color: colors.muted, fontSize: 10, lineHeight: 14 },
  emptyState: { alignItems: "center", paddingHorizontal: 22, paddingVertical: 34, gap: 8 },
  emptyTitle: { color: "#211C35", fontWeight: "700", fontSize: 14, textAlign: "center" },
  emptyText: { color: "#827B8E", fontSize: 12, textAlign: "center", lineHeight: 18 },
  statusState: { alignItems: "center", padding: 30, gap: 10 },
  statusText: { color: "#827B8E", fontSize: 12 },
  errorState: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#EAE4EF",
    padding: 18,
    alignItems: "center",
    gap: 9,
  },
  errorTitle: { color: "#211C35", fontSize: 14, fontWeight: "700", textAlign: "center" },
  errorText: { color: "#827B8E", fontSize: 11, lineHeight: 17, textAlign: "center" },
  retryButton: { backgroundColor: "#6049C8", borderRadius: 20, paddingHorizontal: 18, paddingVertical: 10, marginTop: 4 },
  retryText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  worldLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 16,
    backgroundColor: "#F0EBF8",
  },
  worldLinkIcon: { width: 30, height: 30, alignItems: "center", justifyContent: "center", borderRadius: 15, backgroundColor: "#E4DCF3" },
  worldLinkGlyph: { color: "#6049C8", fontSize: 16 },
  worldLinkCopy: { flex: 1, gap: 2 },
  worldLinkTitle: { color: "#211C35", fontSize: 12, fontWeight: "700" },
  worldLinkSubtitle: { color: "#827B8E", fontSize: 10 },
  worldLinkArrow: { color: "#6049C8", fontSize: 17, fontWeight: "700" },
  footerNote: { color: "#A29BAB", fontSize: 9, textAlign: "center", lineHeight: 14 },
  srOnly: { position: "absolute", width: 1, height: 1, opacity: 0 },
});
