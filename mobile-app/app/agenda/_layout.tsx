import { Stack } from "expo-router";

export default function AgendaLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="[topic]" />
    </Stack>
  );
}
