import { View, Text, ScrollView, Pressable, Dimensions } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { SectionHeader } from "./SectionHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Skill } from "@/types/api";

const CARD_WIDTH = Dimensions.get("window").width * 0.72;

interface SkillsRailProps {
  skills: Skill[];
  isLoading?: boolean;
}

export function SkillsRail({ skills, isLoading }: SkillsRailProps) {
  const router = useRouter();

  if (isLoading) {
    return (
      <View className="mb-6">
        <SectionHeader title="Skills to Explore" subtitle="Learn from experts" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="pl-4">
          {[1, 2].map((i) => (
            <Skeleton
              key={i}
              width={CARD_WIDTH}
              height={180}
              borderRadius={16}
              className="mr-3"
            />
          ))}
        </ScrollView>
      </View>
    );
  }

  if (skills.length === 0) return null;

  return (
    <View className="mb-6">
      <SectionHeader
        title="Skills to Explore"
        subtitle="Courses, lectures & certifications"
        onSeeAll={() => router.push("/(tabs)/learn")}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
      >
        {skills.map((skill) => (
          <Pressable
            key={skill._id}
            onPress={() => router.push(`/learn/skill/${skill._id}`)}
            style={{ width: CARD_WIDTH }}
            className="rounded-2xl overflow-hidden bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 active:opacity-90"
            accessibilityRole="button"
            accessibilityLabel={skill.heading}
          >
            <Image
              source={{
                uri:
                  skill.skillsImage ||
                  "https://picsum.photos/seed/skill/400/240",
              }}
              style={{ width: CARD_WIDTH, height: 120 }}
              contentFit="cover"
            />
            <View className="p-3">
              <Text className="text-xs font-medium text-brand-500 uppercase">
                {skill.topic}
              </Text>
              <Text
                className="font-semibold text-slate-900 dark:text-white mt-1"
                numberOfLines={2}
              >
                {skill.heading}
              </Text>
              <View className="flex-row items-center justify-between mt-2">
                <Text className="text-sm font-bold text-slate-900 dark:text-white">
                  {skill.price === "0" || !skill.price
                    ? "Free"
                    : `₹${skill.price}`}
                </Text>
                <Text className="text-xs text-slate-400">
                  {skill.totalViews ?? 0} views
                </Text>
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
