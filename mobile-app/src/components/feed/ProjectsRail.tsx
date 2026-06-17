import { View, Text, ScrollView, Pressable, Dimensions } from "react-native";
import { Image } from "expo-image";
import { SectionHeader } from "./SectionHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { Avatar } from "./Avatar";
import type { Project } from "@/types/api";

const CARD_WIDTH = Dimensions.get("window").width * 0.78;

interface ProjectsRailProps {
  projects: Project[];
  isLoading?: boolean;
}

export function ProjectsRail({ projects, isLoading }: ProjectsRailProps) {
  if (isLoading) {
    return (
      <View className="mb-6">
        <SectionHeader title="Projects" subtitle="Discover startups" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="pl-4">
          <Skeleton width={CARD_WIDTH} height={160} borderRadius={16} />
        </ScrollView>
      </View>
    );
  }

  if (projects.length === 0) return null;

  return (
    <View className="mb-6">
      <SectionHeader
        title="Projects"
        subtitle="Startups & ideas from the community"
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
      >
        {projects.map((project) => (
          <View
            key={project._id}
            style={{ width: CARD_WIDTH }}
            className="rounded-2xl overflow-hidden bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4"
          >
            <View className="flex-row items-start">
              <Image
                source={{
                  uri:
                    project.projectsImage ||
                    "https://picsum.photos/seed/project/200/200",
                }}
                style={{ width: 64, height: 64, borderRadius: 12 }}
                contentFit="cover"
              />
              <View className="ml-3 flex-1">
                <Text className="text-xs font-medium text-brand-500 uppercase">
                  {project.topic}
                </Text>
                <Text
                  className="font-semibold text-slate-900 dark:text-white mt-0.5"
                  numberOfLines={2}
                >
                  {project.heading}
                </Text>
              </View>
            </View>
            <Text
              className="text-sm text-slate-600 dark:text-slate-300 mt-3"
              numberOfLines={2}
            >
              {project.description}
            </Text>
            <View className="flex-row items-center mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
              <Avatar
                uri={project.user?.profilePhoto}
                name={project.user?.fullName}
                size={28}
              />
              <Text className="text-xs text-slate-500 dark:text-slate-400 ml-2 flex-1">
                {project.user?.fullName}
              </Text>
              <Text className="text-xs text-slate-400">
                {project.totalLikes ?? 0} likes
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
