import { View, Text, Pressable, Dimensions } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import type { Skill } from "@/types/api";
import { Avatar } from "@/components/feed/Avatar";
import { StarRating } from "@/components/learn/StarRating";
import { InstructorBadge } from "@/components/learn/InstructorBadge";

const CARD_WIDTH = (Dimensions.get("window").width - 48) / 2;

interface SkillCardProps {
  skill: Skill;
  onPress: () => void;
  onReviewsPress?: () => void;
}

export function SkillCard({ skill, onPress, onReviewsPress }: SkillCardProps) {
  const price = skill.price;
  const isFree = !price || price === "0";
  const isPaid = !isFree && Boolean(skill.courseSlug);

  return (
    <View
      style={{ width: CARD_WIDTH }}
      className="mb-4 rounded-2xl overflow-hidden bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700"
    >
      <Pressable
        onPress={onPress}
        className="active:opacity-90"
        accessibilityRole="button"
        accessibilityLabel={skill.heading}
      >
        <Image
          source={{
            uri: skill.skillsImage || "https://picsum.photos/seed/skill/400/240",
          }}
          style={{ width: CARD_WIDTH, height: 100 }}
          contentFit="cover"
        />
        <View className="p-3">
          <Text className="text-xs font-semibold text-brand-500 uppercase" numberOfLines={1}>
            {skill.topic}
          </Text>
          <Text
            className="font-semibold text-slate-900 dark:text-white text-sm mt-1"
            numberOfLines={2}
          >
            {skill.heading}
          </Text>
          <View className="mt-2">
            <StarRating
              value={skill.averageRating ?? 0}
              size="sm"
              showValue
              reviewCount={skill.reviewCount ?? 0}
            />
          </View>
          <View className="flex-row items-center justify-between mt-2">
            <Text className="text-sm font-bold text-slate-900 dark:text-white">
              {isFree ? "Free" : `₹${price}`}
            </Text>
            <View className="flex-row items-center">
              <Ionicons name="eye-outline" size={12} color="#94A3B8" />
              <Text className="text-xs text-slate-400 ml-1">{skill.totalViews ?? 0}</Text>
            </View>
          </View>
          <View className="flex-row items-center mt-2 pt-2 border-t border-slate-100 dark:border-slate-700">
            <Avatar
              uri={skill.user?.profilePhoto}
              name={skill.user?.fullName}
              size={22}
            />
            <Text className="text-xs text-slate-500 ml-2 flex-1" numberOfLines={1}>
              {skill.user?.fullName}
            </Text>
            {skill.user?.instructorBadge ? (
              <InstructorBadge badge={skill.user.instructorBadge} />
            ) : null}
          </View>
        </View>
      </Pressable>
      {isPaid && onReviewsPress ? (
        <Pressable
          onPress={onReviewsPress}
          className="mx-3 mb-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 items-center active:opacity-80"
        >
          <Text className="text-xs font-semibold text-brand-500">
            {(skill.reviewCount ?? 0) > 0
              ? `Read reviews (${skill.reviewCount})`
              : "See reviews"}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
