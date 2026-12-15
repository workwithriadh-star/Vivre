import { Pressable, StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";
import { ScreenShell } from "../../components/ScreenShell";
import { colors, radius, spacing } from "../../theme/tokens";

const conversations = [
  { initials: "C", name: "Camille", message: "Tu viens vendredi, hein ?", time: "10:42", tint: colors.peach, unread: true },
  { initials: "T", name: "Thomas", message: "🎙 0:34 · Écoute ça...", time: "09:18", tint: colors.lime, unread: true },
  { initials: "S", name: "Sarah", message: "Je suis pas du tout d'accord 😂", time: "Hier", tint: colors.lavender, unread: false },
  { initials: "L", name: "Les colocs", message: "Camille : J'ai une idée pour vendredi...", time: "Hier", tint: colors.forestSoft, unread: false },
];

export default function InboxScreen() {
  return (
    <ScreenShell eyebrow="Lundi · Lyon" title="Inbox" subtitle="Your people, your conversations.">
      <View style={styles.worldCard}>
        <View style={styles.worldCardTop}>
          <Text style={styles.cardEyebrow}>A LITTLE SOMETHING IS HAPPENING</Text>
          <Text style={styles.sparkle}>✳</Text>
        </View>
        <Text style={styles.worldTitle}>Friday dinner plans</Text>
        <Text style={styles.worldBody}>
          Camille is trying to get everyone together. The group has opinions.
        </Text>
        <Link href="/plans" asChild>
          <Pressable style={styles.cardLink}>
            <Text style={styles.cardLinkText}>See what’s happening</Text>
            <Text style={styles.cardArrow}>↗</Text>
          </Pressable>
        </Link>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Messages</Text>
        <Text style={styles.sectionMeta}>4 conversations</Text>
      </View>

      <View style={styles.list}>
        {conversations.map((item) => (
          <Pressable
            key={item.name}
            accessibilityRole="button"
            accessibilityLabel={"Open " + item.name + " conversation"}
            style={({ pressed }) => [styles.conversation, pressed && styles.pressed]}
          >
            <View style={[styles.avatar, { backgroundColor: item.tint }]}>
              <Text style={styles.avatarText}>{item.initials}</Text>
            </View>
            <View style={styles.conversationBody}>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.time}>{item.time}</Text>
              </View>
              <View style={styles.previewRow}>
                <Text numberOfLines={1} style={[styles.preview, item.unread && styles.previewUnread]}>
                  {item.message}
                </Text>
                {item.unread ? <View style={styles.unreadDot} /> : null}
              </View>
            </View>
          </Pressable>
        ))}
      </View>

      <Text style={styles.note}>
        A visual foundation with sample content. Live conversations and character memory will be connected in the social-system implementation.
      </Text>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  worldCard: { backgroundColor: colors.forest, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm },
  worldCardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardEyebrow: { color: "#DDE9B6", fontSize: 10, fontWeight: "700", letterSpacing: 1.1 },
  sparkle: { color: "#DDE9B6", fontSize: 22 },
  worldTitle: { color: "#FFFFFF", fontSize: 22, fontWeight: "700" },
  worldBody: { color: "#E3EDE6", fontSize: 14, lineHeight: 21, maxWidth: 290 },
  cardLink: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 10, marginTop: spacing.sm, backgroundColor: "#FFFFFF", borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 10 },
  cardLinkText: { color: colors.forest, fontWeight: "700", fontSize: 12 },
  cardArrow: { color: colors.forest, fontWeight: "700" },
  sectionHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
  sectionTitle: { color: colors.ink, fontSize: 19, fontWeight: "700" },
  sectionMeta: { color: colors.muted, fontSize: 12 },
  list: { backgroundColor: colors.surface, borderRadius: radius.lg, paddingHorizontal: spacing.md },
  conversation: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: 15, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  pressed: { opacity: 0.7 },
  avatar: { width: 50, height: 50, borderRadius: 25, alignItems: "center", justifyContent: "center" },
  avatarText: { color: colors.ink, fontSize: 17, fontWeight: "700" },
  conversationBody: { flex: 1, gap: 6 },
  nameRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  name: { color: colors.ink, fontWeight: "700", fontSize: 15 },
  time: { color: colors.muted, fontSize: 11 },
  previewRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  preview: { color: colors.secondary, fontSize: 13, flex: 1 },
  previewUnread: { color: colors.ink, fontWeight: "600" },
  unreadDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.forest },
  note: { color: colors.muted, fontSize: 11, lineHeight: 17, paddingHorizontal: 3 },
});
