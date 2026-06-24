import { Stack } from "expo-router";

export default function UploadsLayout() {
  return (
    <Stack
      screenOptions={{
        headerBackTitle: "Back",
        headerTintColor: "#0A66C2",
      }}
    >
      <Stack.Screen name="index" options={{ title: "Create" }} />
      <Stack.Screen name="video" options={{ title: "Upload Video" }} />
      <Stack.Screen name="event" options={{ title: "Upload Event" }} />
      <Stack.Screen
        name="event-organizer-apply"
        options={{ title: "Event Proposal" }}
      />
      <Stack.Screen name="post" options={{ title: "Upload Post" }} />
    </Stack>
  );
}
