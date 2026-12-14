import { Stack } from "expo-router";
import { ConversationProvider } from "@/context/ConversationContext";

export default function RootLayout() {
  return (
    <ConversationProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="history" />
      </Stack>
    </ConversationProvider>
  );
}