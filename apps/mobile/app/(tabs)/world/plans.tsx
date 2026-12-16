import { StyleSheet, Text, View } from "react-native";
import { ScreenShell } from "../../../components/ScreenShell";
import { WorldSubnav } from "../../../components/WorldSubnav";
import { colors, radius, spacing } from "../../../theme/tokens";

export default function PlansScreen() {
  return (
    <ScreenShell eyebrow="The social calendar" title="Plans" subtitle="The little things everyone is trying to organize.">
      <WorldSubnav active="plans" />
      <View style={styles.featured}>
        <View style={styles.date}>
          <Text style={styles.dateDay}>19</Text>
          <Text style={styles.dateMonth}>DEC</Text>
        </View>
        <View style={styles.eventCopy}>
          <Text style={styles.eventStatus}>INVITATION · FRIDAY</Text>
          <Text style={styles.eventTitle}>Dinner at Camille’s</Text>
          <Text style={styles.eventDetail}>Camille’s apartment · 20:00</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>A few details to figure out</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Where should we eat?</Text>
        <Text style={styles.cardBody}>
          Camille wants to cook. Sarah would rather go out. Thomas is mostly interested in the food.
        </Text>
        <Text style={styles.cardHint}>The group is still deciding.</Text>
      </View>

      <Text style={styles.note}>
        Sample event content. Invitations, responses, event state and connected conversations will be powered by the world engine.
      </Text>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  featured: { flexDirection: "row", alignItems: "center", gap: spacing.md, backgroundColor: "#EFEEE8", borderRadius: radius.md, padding: spacing.lg },
  date: { width: 58, height: 66, borderRadius: 12, backgroundColor: colors.forestSoft, justifyContent: "center", alignItems: "center" },
  dateDay: { color: colors.forest, fontSize: 25, fontWeight: "800" },
  dateMonth: { color: colors.forest, fontSize: 10, fontWeight: "800", letterSpacing: 1.1 },
  eventCopy: { flex: 1, gap: 5 },
  eventStatus: { color: colors.forest, fontSize: 10, letterSpacing: 1.1, fontWeight: "700" },
  eventTitle: { color: colors.ink, fontFamily: "Georgia", fontSize: 21, fontWeight: "400" },
  eventDetail: { color: colors.secondary, fontSize: 12 },
  sectionTitle: { color: colors.ink, fontWeight: "700", fontSize: 18 },
  card: { backgroundColor: "transparent", paddingVertical: spacing.lg, paddingHorizontal: 0, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, gap: 9 },
  cardTitle: { color: colors.ink, fontWeight: "700", fontSize: 16 },
  cardBody: { color: colors.secondary, lineHeight: 21, fontSize: 13 },
  cardHint: { color: colors.forest, fontSize: 12, fontWeight: "700", marginTop: 3 },
  note: { color: colors.muted, fontSize: 11, lineHeight: 17 },
});
