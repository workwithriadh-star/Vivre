import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { Redirect, Tabs } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../features/auth/AuthProvider";
import { colors } from "../../theme/tokens";

function tabIcon(glyph: string, isTextIcon = false) {
  return ({ color, focused }: { color: string; focused: boolean }) => (
    <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
      <Text
        style={[
          styles.icon,
          isTextIcon && styles.textIcon,
          { color },
        ]}
      >
        {glyph}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  const { configured, loading, session } = useAuth();

  if (loading) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator color={colors.forest} />
      </SafeAreaView>
    );
  }

  if (configured && !session) {
    return <Redirect href="/(auth)" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.forest,
        tabBarInactiveTintColor: colors.muted,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          height: 76,
          paddingTop: 7,
          paddingBottom: 7,
          paddingHorizontal: 8,
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
          borderTopWidth: StyleSheet.hairlineWidth,
          elevation: 0,
        },
        tabBarItemStyle: {
          borderRadius: 16,
        },
        tabBarIconStyle: {
          marginTop: 1,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          lineHeight: 13,
          fontWeight: "600",
          marginTop: 1,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Inbox", tabBarIcon: tabIcon("✉") }}
      />
      <Tabs.Screen
        name="world"
        options={{ title: "World", tabBarIcon: tabIcon("◎") }}
      />
      <Tabs.Screen
        name="situations"
        options={{ title: "Situations", tabBarIcon: tabIcon("✳") }}
      />
      <Tabs.Screen
        name="french"
        options={{ title: "French", tabBarIcon: tabIcon("Aa", true) }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.paper,
  },
  iconWrap: {
    width: 30,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  iconWrapActive: {
    backgroundColor: colors.forestSoft,
  },
  icon: {
    fontSize: 18,
    lineHeight: 22,
    fontWeight: "600",
  },
  textIcon: {
    fontSize: 14,
    letterSpacing: -0.8,
  },
});
