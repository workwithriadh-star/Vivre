import { Stack } from "expo-router";
import { StatusBar } from "react-native";
import { AuthProvider } from "../features/auth/AuthProvider";
import { ConversationProvider } from "../features/conversations/ConversationProvider";
import { colors } from "../theme/tokens";

export default function RootLayout() {
  return (
    <AuthProvider>
      <ConversationProvider>
        <StatusBar barStyle="dark-content" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.paper },
          }}
        >
          <Stack.Screen name="(auth)" />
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
    </AuthProvider>
  );
}
