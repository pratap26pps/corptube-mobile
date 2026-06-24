import { View, Text, ScrollView, ActivityIndicator, Pressable } from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, Stack, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { fetchSkillById, toggleSkillSave } from "@/services/skills.service";
import { getCourseSlugForSkill, fetchProgram } from "@/services/learning.service";
import { enrollInCourse } from "@/services/lms.service";
import { confirmSkillPayment } from "@/services/payments.service";
import { LEARN_QUERY_KEYS } from "@/constants/learn";
import { Avatar } from "@/components/feed/Avatar";
import { Button } from "@/components/ui/Button";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { PaymentReceiptModal } from "@/components/learn/PaymentReceiptModal";
import { StarRating } from "@/components/learn/StarRating";
import { InstructorBadge } from "@/components/learn/InstructorBadge";
import { SkillReviewsSection } from "@/components/learn/SkillReviewsSection";
import { useAuth } from "@/hooks/useAuth";
import { useRazorpay } from "@/hooks/useRazorpay";
import { useState, useEffect } from "react";
import type { SkillBooking } from "@/types/payments";

function getSkillPrice(skill: { price?: string }) {
  const amount = Number(skill.price);
  return Number.isFinite(amount) && amount > 0 ? amount : 0;
}

export default function SkillDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { openCheckout } = useRazorpay();
  const [enrolling, setEnrolling] = useState(false);
  const [enrollError, setEnrollError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SkillBooking | null>(null);
  const [resolvedSlug, setResolvedSlug] = useState<string | null>(null);

  const { data: skill, isLoading, error } = useQuery({
    queryKey: LEARN_QUERY_KEYS.skill(id ?? ""),
    queryFn: () => fetchSkillById(id!),
    enabled: !!id,
  });

  const { data: courseSlug, isLoading: slugLoading } = useQuery({
    queryKey: ["skill-course-slug", id, skill?.courseSlug],
    queryFn: async () => {
      if (skill?.courseSlug) return skill.courseSlug;
      const linked = await getCourseSlugForSkill(skill!._id);
      return linked.slug;
    },
    enabled: !!skill,
  });

  const { data: program, isLoading: programLoading } = useQuery({
    queryKey: LEARN_QUERY_KEYS.program(courseSlug ?? ""),
    queryFn: () => fetchProgram(courseSlug!),
    enabled: !!courseSlug && !!user,
  });

  const isEnrolled = Boolean(program?.enrollment);
  const isOwner = Boolean(
    user &&
      skill?.user?._id &&
      String(skill.user._id) === String(user._id ?? user.id)
  );
  const price = skill ? getSkillPrice(skill) : 0;
  const isFree = price === 0;
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!skill || !user) return;
    const uid = user._id ?? user.id;
    setIsSaved((skill.savedBy ?? []).some((id) => String(id) === String(uid)));
  }, [skill, user]);

  async function handleStartLearning() {
    if (!skill || !courseSlug) return;
    setEnrolling(true);
    setEnrollError(null);
    try {
      if (isFree) {
        await enrollInCourse({ slug: courseSlug, paymentMethod: "free" });
        router.replace(`/learn/course/${courseSlug}`);
        return;
      }

      const amountPaise = Math.round(price * 100);
      const payment = await openCheckout({
        amountPaise,
        description: `${skill.topic} - ${skill.heading}`,
        prefill: {
          name: user?.fullName,
          email: user?.email,
        },
      });

      const booking = await confirmSkillPayment({
        skillId: skill._id,
        skillName: skill.topic,
        skillHeading: skill.heading,
        skillPrice: price,
        amountPaise,
        userId: user?._id ?? user?.id,
        userEmail: user?.email,
        ...payment,
      });

      try {
        await enrollInCourse({ slug: courseSlug, paymentMethod: "razorpay" });
      } catch (enrollErr) {
        const msg = enrollErr instanceof Error ? enrollErr.message : "";
        if (!msg.toLowerCase().includes("already")) throw enrollErr;
      }

      setResolvedSlug(courseSlug);
      setReceipt({ ...booking, courseSlug });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not start learning";
      if (msg !== "Payment cancelled") setEnrollError(msg);
    } finally {
      setEnrolling(false);
    }
  }

  function handleContinueFromReceipt() {
    const slug = resolvedSlug || receipt?.courseSlug || courseSlug;
    setReceipt(null);
    if (slug) router.replace(`/learn/course/${slug}`);
  }

  const checkingEnrollment = !!user && !!skill && (slugLoading || programLoading);
  const redirecting = false;

  if (isLoading || checkingEnrollment || redirecting) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-brand-900">
        <ActivityIndicator size="large" color="#0A66C2" />
        {redirecting ? (
          <Text className="text-slate-500 mt-3 text-sm">Opening your course…</Text>
        ) : null}
      </View>
    );
  }

  if (error || !skill) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-brand-900 px-6">
        <AlertBanner message="Skill not found or failed to load." />
        <Pressable onPress={() => router.back()} className="mt-4">
          <Text className="text-brand-500 font-medium">Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: skill.heading,
          headerBackTitle: "Back",
        }}
      />
      <View className="flex-1 bg-slate-50 dark:bg-brand-900">
        <ScrollView showsVerticalScrollIndicator={false}>
          <Image
            source={{
              uri: skill.skillsImage || "https://picsum.photos/seed/skill/800/400",
            }}
            style={{ width: "100%", height: 220 }}
            contentFit="cover"
          />
          <View className="px-4 py-5">
            <Text className="text-xs font-bold text-brand-500 uppercase tracking-wide">
              {skill.topic}
            </Text>
            <Text className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {skill.heading}
            </Text>

            <View className="flex-row items-center mt-4">
              <Avatar
                uri={skill.user?.profilePhoto}
                name={skill.user?.fullName}
                size={40}
              />
              <View className="ml-3 flex-1">
                <Text className="font-medium text-slate-900 dark:text-white">
                  {skill.user?.fullName}
                </Text>
                <Text className="text-xs text-slate-500">Instructor</Text>
                {skill.user?.instructorBadge ? (
                  <View className="mt-1">
                    <InstructorBadge badge={skill.user.instructorBadge} />
                  </View>
                ) : null}
              </View>
            </View>

            <View className="mt-3">
              <StarRating
                value={skill.averageRating ?? 0}
                size="md"
                showValue
                reviewCount={skill.reviewCount ?? 0}
              />
            </View>

            <View className="flex-row items-center gap-4 mt-4">
              <View className="flex-row items-center">
                <Ionicons name="eye-outline" size={16} color="#94A3B8" />
                <Text className="text-sm text-slate-500 ml-1">
                  {skill.totalViews ?? 0} views
                </Text>
              </View>
              <View className="flex-row items-center">
                <Ionicons name="heart-outline" size={16} color="#94A3B8" />
                <Text className="text-sm text-slate-500 ml-1">
                  {skill.totalLikes ?? 0} likes
                </Text>
              </View>
            </View>

            {skill.description ? (
              <Text className="text-slate-600 dark:text-slate-300 mt-5 leading-6">
                {skill.description}
              </Text>
            ) : null}

            {enrollError ? (
              <View className="mt-4">
                <AlertBanner message={enrollError} />
              </View>
            ) : null}

            <SkillReviewsSection
              skillId={skill._id}
              userId={user?._id ?? user?.id}
              isOwner={Boolean(user && skill.user?._id === (user._id ?? user.id))}
              canReview={Boolean(user) && (isFree || isEnrolled)}
              initialAverage={skill.averageRating ?? 0}
              initialCount={skill.reviewCount ?? 0}
            />
          </View>
        </ScrollView>

        <View className="px-4 py-4 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-2xl font-bold text-slate-900 dark:text-white">
              {isOwner ? "Your skill" : isFree ? "Free" : `₹${price}`}
            </Text>
            {user && !isOwner ? (
              <Pressable
                onPress={async () => {
                  const uid = user._id ?? user.id;
                  if (!uid) return;
                  setSaving(true);
                  try {
                    await toggleSkillSave(skill._id, uid, isSaved ? "unsave" : "save");
                    setIsSaved(!isSaved);
                  } finally {
                    setSaving(false);
                  }
                }}
                className="flex-row items-center gap-1"
              >
                <Ionicons
                  name={isSaved ? "bookmark" : "bookmark-outline"}
                  size={22}
                  color="#0A66C2"
                />
                <Text className="text-sm text-brand-500 font-medium">
                  {isSaved ? "Unsave" : "Save"}
                </Text>
              </Pressable>
            ) : null}
          </View>
          <Button
            title={
              enrolling
                ? "Processing..."
                : isOwner || isEnrolled
                  ? "Continue learning"
                  : isFree
                    ? "Start Learning"
                    : `Buy & Enroll · ₹${price}`
            }
            onPress={() => {
              if ((isOwner || isEnrolled) && courseSlug) {
                router.push(`/learn/course/${courseSlug}`);
                return;
              }
              if (isOwner) return;
              handleStartLearning();
            }}
            loading={enrolling}
            disabled={!courseSlug}
          />
          {courseSlug ? (
            <Pressable
              onPress={() => router.push(`/learn/course/${courseSlug}`)}
              className="mt-3 items-center py-2"
            >
              <Text className="text-brand-500 font-medium">Go to course hub</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <PaymentReceiptModal
        visible={Boolean(receipt)}
        booking={receipt}
        user={user}
        onClose={handleContinueFromReceipt}
        onContinue={handleContinueFromReceipt}
      />
    </>
  );
}
