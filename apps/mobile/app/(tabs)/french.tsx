import { StyleSheet, Text, View } from "react-native";
import { ScreenShell } from "../../components/ScreenShell";
import { colors, radius, spacing } from "../../theme/tokens";

const skills = [
  { label: "Everyday conversation", value: "Growing" },
  { label: "Natural expressions", value: "In progress" },
  { label: "Expressing opinions", value: "To explore" },
];

export default function FrenchScreen() {
  return (
    <ScreenShell eyebrow="Your French" title="French" subtitle="A picture of how you communicate, not just what you remember.">
      <View style={styles.profileCard}>
        <Text style={styles.profileEyebrow}>YOUR COMMUNICATION PROFILE</Text>
        <Text style={styles.level}>A little more natural, every day.</Text>
        <Text style={styles.profileBody}>
          Your profile will grow from real conversations, voice notes and moments when you find the words you need.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Skills we're developing</Text>
      <View style={styles.skillList}>
        {skills.map((skill) => (
          <View key={skill.label} style={styles.skillRow}>
            <Text style={styles.skillLabel}>{skill.label}</Text>
            <Text style={styles.skillValue}>{skill.value}</Text>
          </View>
        ))}
      </View>

      <View style={styles.tipCard}>
        <Text style={styles.tipEyebrow}>A PRODUCT PRINCIPLE</Text>
        <Text style={styles.tipText}>
          Meaning first. Naturalness next. Perfect grammar is not the price of being part of the conversation.
        </Text>
      </View>
      <Text style={styles.note}>
        The labels are illustrative. No proficiency score is being calculated yet.
      </Text>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  profileCard: { paddingVertical: spacing.sm, paddingHorizontal: 0, backgroundColor: "transparent", gap: 12 },
  profileEyebrow: { color: colors.forest, letterSpacing: 1.1, fontWeight: "700", fontSize: 10 },
  level: { color: colors.ink, fontFamily: "Georgia", fontWeight: "400", fontSize: 27, lineHeight: 33 },
  profileBody: { color: colors.secondary, lineHeight: 21, fontSize: 13 },
  sectionTitle: { color: colors.ink, fontWeight: "700", fontSize: 18 },
  skillList: { backgroundColor: "transparent", paddingHorizontal: 0 },
  skillRow: { minHeight: 57, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line, gap: spacing.sm },
  skillLabel: { color: colors.ink, fontSize: 13, fontWeight: "600" },
  skillValue: { color: colors.forest, fontSize: 12, fontWeight: "700" },
  tipCard: { backgroundColor: "transparent", paddingVertical: spacing.lg, paddingHorizontal: 0, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, gap: 9 },
  tipEyebrow: { color: colors.forest, fontWeight: "700", letterSpacing: 1.2, fontSize: 10 },
  tipText: { color: colors.ink, fontFamily: "Georgia", fontWeight: "400", fontSize: 19, lineHeight: 27 },
  note: { color: colors.muted, fontSize: 11, lineHeight: 17 },
});
