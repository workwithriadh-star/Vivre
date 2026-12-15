import { Stack } from "expo-router";
import { StatusBar } from "react-native";
import { ConversationProvider } from "../features/conversations/ConversationProvider";
import { colors } from "../theme/tokens";

export default function RootLayout() {
  return (
    <ConversationProvider>
      <StatusBar barStyle="dark-content" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.paper },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="conversation/[id]"
          options={{
            animation: "slide_from_right",
            gestureEnabled: true,
          }}
        />
      </Stack>
    </ConversationProvider>
  );
}
