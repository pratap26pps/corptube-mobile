import { View } from "react-native";
import { Stack, useRouter } from "expo-router";
import { CreateProgramWizard } from "@/components/learn/CreateProgramWizard";

export default function CreateProgramScreen() {
  const router = useRouter();

  return (
    <>
      <Stack.Screen options={{ title: "Create program", headerShown: true }} />
      <View className="flex-1">
        <CreateProgramWizard onClose={() => router.back()} onSuccess={() => router.replace("/learn/studio")} />
      </View>
    </>
  );
}
