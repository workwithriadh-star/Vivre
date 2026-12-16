import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "../theme/tokens";

type WorldSection = "neighbourhood" | "plans";

type WorldSubnavProps = {
  active: WorldSection;
};

export function WorldSubnav({ active }: WorldSubnavProps) {
  return (
    <View style={styles.container}>
      <Link href="/world" asChild>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: active === "neighbourhood" }}
          style={({ pressed }) => [
            styles.tab,
            active === "neighbourhood" && styles.activeTab,
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.label, active === "neighbourhood" && styles.activeLabel]}>
            Neighbourhood
          </Text>
        </Pressable>
      </Link>
      <Link href="/world/plans" asChild>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: active === "plans" }}
          style={({ pressed }) => [
            styles.tab,
            active === "plans" && styles.activeTab,
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.label, active === "plans" && styles.activeLabel]}>
            Plans
          </Text>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    padding: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    gap: 4,
  },
  tab: {
    flex: 1,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
  },
  activeTab: {
    backgroundColor: colors.forest,
  },
  label: {
    color: colors.secondary,
    fontSize: 12,
    fontWeight: "600",
  },
  activeLabel: {
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.75,
  },
});
