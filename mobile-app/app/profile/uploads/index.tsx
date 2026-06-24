import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { UploadOptionCard } from "@/components/uploads/UploadOptionCard";
import { EventOrganizerAccessBar } from "@/components/uploads/EventOrganizerAccessBar";
import {
  UPLOAD_HUB_ITEMS,
  UPLOAD_MONETIZATION_TIPS,
} from "@/constants/uploads";

export default function UploadsHubScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const eventItem = UPLOAD_HUB_ITEMS.find((item) => item.id === "event");
  const otherItems = UPLOAD_HUB_ITEMS.filter((item) => item.id !== "event");

  return (
    <ScrollView
      className="flex-1 bg-slate-50 dark:bg-brand-900"
      contentContainerStyle={{ padding: 16, paddingBottom: 24 + insets.bottom }}
    >
      <Text className="text-2xl font-bold text-slate-900 dark:text-white">Create</Text>
      <Text className="text-slate-500 mt-2 mb-6 leading-5">
        Share videos, events, and posts — with full control over monetization and advertising
      </Text>

      {eventItem ? (
        <View className="mb-4">
          <UploadOptionCard
            icon={eventItem.icon}
            label={eventItem.label}
            description={eventItem.description}
            fields={eventItem.fields}
            onPress={() => router.push(eventItem.route as never)}
          />
          <Text className="text-xs text-slate-400 mt-2 mb-3 leading-5 px-1">
            Submit a proposal first — admin approval publishes your event live.
          </Text>
          <EventOrganizerAccessBar />
        </View>
      ) : null}

      {otherItems.map((item) => (
        <UploadOptionCard
          key={item.id}
          icon={item.icon}
          label={item.label}
          description={item.description}
          fields={item.fields}
          onPress={() => router.push(item.route as never)}
        />
      ))}

      <View className="mt-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4">
        <View className="flex-row items-center mb-3">
          <View className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/40 items-center justify-center mr-3">
            <Ionicons name="megaphone-outline" size={20} color="#0A66C2" />
          </View>
          <View className="flex-1">
            <Text className="font-semibold text-slate-900 dark:text-white">
              Monetization & Advertising
            </Text>
            <Text className="text-sm text-slate-500">
              Configure how your content earns revenue
            </Text>
          </View>
        </View>

        {UPLOAD_MONETIZATION_TIPS.map((tip) => (
          <View
            key={tip.title}
            className="mb-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700"
          >
            <View className="flex-row items-center gap-2 mb-1">
              <Ionicons name={tip.icon} size={16} color="#0A66C2" />
              <Text className="text-sm font-medium text-slate-900 dark:text-white">
                {tip.title}
              </Text>
            </View>
            <Text className="text-xs text-slate-500 leading-5">{tip.description}</Text>
          </View>
        ))}

        <Text className="text-xs text-slate-400 mt-2 leading-5">
          Free posts and videos publish instantly with no ads. Premium pricing or ad eligibility
          requires a Razorpay listing payment to CorpTube first.
        </Text>
      </View>
    </ScrollView>
  );
}
