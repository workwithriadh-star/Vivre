import { StyleSheet, Text, View } from "react-native";
import { ScreenShell } from "../../components/ScreenShell";
import { colors, radius, spacing } from "../../theme/tokens";

export default function SituationsScreen() {
  return (
    <ScreenShell
      eyebrow="Curated practice"
      title="Situations"
      subtitle="Step into everyday moments and find your own words."
    >
      <View style={styles.card}>
        <Text style={styles.cardEyebrow}>A DIFFERENT WAY TO PRACTISE</Text>
        <Text style={styles.cardTitle}>French, in real-life moments.</Text>
        <Text style={styles.cardBody}>
          Choose a situation, decide how much help you need, then respond in your own way.
        </Text>
      </View>

      <View style={styles.status}>
        <Text style={styles.statusTitle}>The situation library is being prepared.</Text>
        <Text style={styles.statusBody}>
          Curated situations and interactive practice will arrive in a later phase.
        </Text>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "transparent",
    paddingVertical: spacing.sm,
    paddingHorizontal: 0,
    gap: 12,
  },
  cardEyebrow: {
    color: colors.forest,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  cardTitle: {
    color: colors.ink,
    fontFamily: "Georgia",
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "400",
  },
  cardBody: {
    color: colors.secondary,
    fontSize: 13,
    lineHeight: 21,
  },
  status: {
    backgroundColor: "transparent",
    paddingVertical: spacing.lg,
    paddingHorizontal: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    gap: 7,
  },
  statusTitle: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "700",
  },
  statusBody: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 19,
  },
});
