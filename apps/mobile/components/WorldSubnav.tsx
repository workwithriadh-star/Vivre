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
    flexDirection: "row",
    padding: 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    gap: 22,
  },
  tab: {
    flex: 1,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
    borderRadius: 0,
  },
  activeTab: {
    backgroundColor: "transparent",
    borderBottomWidth: 2,
    borderBottomColor: colors.forest,
  },
  label: {
    color: colors.secondary,
    fontSize: 13,
    fontWeight: "600",
  },
  activeLabel: {
    color: colors.forest,
  },
  pressed: {
    opacity: 0.75,
  },
});
