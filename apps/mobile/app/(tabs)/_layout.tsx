import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import type { ComponentProps } from "react";
import { Redirect, Tabs } from "expo-router";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../features/auth/AuthProvider";
import { colors } from "../../theme/tokens";

const TAB_PRESENTATION: Record<string, { label: string; glyph: string }> = {
  index: { label: "Accueil", glyph: "⌂" },
  world: { label: "Les gens", glyph: "♧" },
  situations: { label: "Activités", glyph: "▦" },
  french: { label: "Moi", glyph: "♙" },
};

type VivreTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];
type VivreNavigation = {
  emit: (event: { type: "tabPress"; target: string; canPreventDefault: true }) => { defaultPrevented: boolean };
  navigate: (name: string, params?: object) => void;
};

function VivreTabBar(props: VivreTabBarProps) {
  const { state, descriptors } = props;
  // Expo Router supplies navigation at runtime; its inferred tabBar prop type
  // omits it in this workspace because bottom-tabs is not a direct dependency.
  const navigation = (props as VivreTabBarProps & { navigation: VivreNavigation }).navigation;
  const insets = useSafeAreaInsets();
  const leftRoutes = state.routes.filter((route) => route.name === "index" || route.name === "world");
  const rightRoutes = state.routes.filter((route) => route.name === "situations" || route.name === "french");

  function renderTab(route: (typeof state.routes)[number]) {
    const presentation = TAB_PRESENTATION[route.name];
    if (!presentation) return null;
    const focused = state.routes[state.index]?.key === route.key;
    const options = descriptors[route.key]?.options;
    return (
      <Pressable
        key={route.key}
        accessibilityRole="button"
        accessibilityState={focused ? { selected: true } : {}}
        accessibilityLabel={options?.tabBarAccessibilityLabel ?? presentation.label}
        onPress={() => {
          const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
        }}
        style={styles.tabItem}
      >
        <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
          <Text style={[styles.icon, focused && styles.iconActive]}>{presentation.glyph}</Text>
        </View>
        <Text style={[styles.label, focused && styles.labelActive]}>{presentation.label}</Text>
      </Pressable>
    );
  }

  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {leftRoutes.map(renderTab)}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="VIVRE, accueil"
        onPress={() => navigation.navigate("index")}
        style={styles.brandSlot}
      >
        <View style={styles.brandButton}><Text style={styles.brandLetter}>V</Text></View>
      </Pressable>
      {rightRoutes.map(renderTab)}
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

  if (configured && !session) return <Redirect href="/(auth)" />;

  return (
    <Tabs
      tabBar={(props) => <VivreTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.forest,
        tabBarInactiveTintColor: colors.muted,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Accueil" }} />
      <Tabs.Screen name="world" options={{ title: "Les gens" }} />
      <Tabs.Screen name="situations" options={{ title: "Activités" }} />
      <Tabs.Screen name="french" options={{ title: "Moi" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.paper },
  tabBar: {
    minHeight: 78,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingTop: 9,
    paddingHorizontal: 8,
    backgroundColor: "#FFFCFF",
    borderTopColor: "#EEE8F0",
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  tabItem: { flex: 1, minWidth: 0, alignItems: "center", justifyContent: "center", gap: 3 },
  iconWrap: { width: 34, height: 30, alignItems: "center", justifyContent: "center", borderRadius: 15 },
  iconWrapActive: { backgroundColor: "#F0EBFA" },
  icon: { color: colors.muted, fontSize: 23, lineHeight: 27 },
  iconActive: { color: colors.forest },
  label: { color: colors.muted, fontSize: 10, lineHeight: 13, fontWeight: "500" },
  labelActive: { color: colors.forest, fontWeight: "700" },
  brandSlot: { flex: 1, alignItems: "center", justifyContent: "center" },
  brandButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.forest,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -19,
    borderWidth: 4,
    borderColor: "#FFFCFF",
  },
  brandLetter: { color: "#FFFFFF", fontSize: 29, fontWeight: "500", lineHeight: 34 },
});
