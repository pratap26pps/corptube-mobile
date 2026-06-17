import { View, Text, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { Button } from "@/components/ui/Button";
import { useAppDispatch } from "@/store";
import { setOnboarded } from "@/store/slices/uiSlice";

const { width } = Dimensions.get("window");

const SLIDES = [
  {
    title: "Connect with Founders",
    subtitle: "Network with entrepreneurs, investors, and business leaders across India.",
  },
  {
    title: "Learn & Grow",
    subtitle: "Access skills, live classes, quizzes, and AI-powered tutoring.",
  },
  {
    title: "Build Your Brand",
    subtitle: "Share posts, videos, projects, and earn CorpCoins.",
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  function handleGetStarted() {
    dispatch(setOnboarded(true));
    router.replace("/(auth)/login");
  }

  return (
    <View className="flex-1 bg-brand-900 px-6 justify-end pb-12">
      <View className="flex-1 justify-center">
        {SLIDES.map((slide, i) => (
          <View key={i} className="mb-8" style={{ width: width - 48 }}>
            <Text className="text-white text-3xl font-bold mb-3">
              {slide.title}
            </Text>
            <Text className="text-slate-300 text-base leading-6">
              {slide.subtitle}
            </Text>
          </View>
        ))}
      </View>
      <Button title="Get Started" onPress={handleGetStarted} size="lg" />
      <Button
        title="I already have an account"
        variant="ghost"
        onPress={() => {
          dispatch(setOnboarded(true));
          router.replace("/(auth)/login");
        }}
        className="mt-3"
      />
    </View>
  );
}
