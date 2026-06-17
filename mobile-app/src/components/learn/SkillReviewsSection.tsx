import { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { StarRating } from "./StarRating";
import { InstructorBadge } from "./InstructorBadge";
import { Avatar } from "@/components/feed/Avatar";
import { Button } from "@/components/ui/Button";
import {
  deleteSkillReview,
  fetchSkillReviews,
  submitSkillReview,
} from "@/services/skills.service";
import type { SkillReview } from "@/types/api";

interface SkillReviewsSectionProps {
  skillId: string;
  userId?: string;
  isOwner?: boolean;
  canReview?: boolean;
  initialAverage?: number;
  initialCount?: number;
}

function getErrorMessage(err: unknown, fallback: string) {
  if (typeof err === "object" && err && "response" in err) {
    const response = (err as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) return response.data.message;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}

function formatReviewDate(value?: string) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function SkillReviewsSection({
  skillId,
  userId,
  isOwner = false,
  canReview = true,
  initialAverage = 0,
  initialCount = 0,
}: SkillReviewsSectionProps) {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [reviews, setReviews] = useState<SkillReview[]>([]);
  const [myReview, setMyReview] = useState<SkillReview | null>(null);
  const [averageRating, setAverageRating] = useState(initialAverage);
  const [reviewCount, setReviewCount] = useState(initialCount);
  const [instructorBadge, setInstructorBadge] = useState<string | null>(null);
  const [instructorRatingAvg, setInstructorRatingAvg] = useState(0);
  const [instructorReviewCount, setInstructorReviewCount] = useState(0);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchSkillReviews(skillId);
      setReviews(data.reviews);
      setMyReview(data.myReview);
      setAverageRating(data.averageRating);
      setReviewCount(data.reviewCount);
      setInstructorBadge(data.instructor?.instructorBadge ?? null);
      setInstructorRatingAvg(data.instructor?.instructorRatingAvg ?? 0);
      setInstructorReviewCount(data.instructor?.instructorReviewCount ?? 0);
      if (data.myReview) {
        setRating(data.myReview.rating);
        setText(data.myReview.text || "");
      }
    } catch {
      Alert.alert("Error", "Could not load reviews");
    } finally {
      setLoading(false);
    }
  }, [skillId]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  async function handleSubmit() {
    if (!userId) {
      Alert.alert("Sign in required", "Please sign in to leave a review.");
      return;
    }
    setSubmitting(true);
    try {
      const data = await submitSkillReview(skillId, { rating, text });
      setAverageRating(data.averageRating);
      setReviewCount(data.reviewCount);
      setMyReview(data.review);
      await loadReviews();
    } catch (err) {
      const message = getErrorMessage(err, "Could not save review");
      Alert.alert("Review failed", message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    setSubmitting(true);
    try {
      const data = await deleteSkillReview(skillId);
      setAverageRating(data.averageRating);
      setReviewCount(data.reviewCount);
      setMyReview(null);
      setRating(5);
      setText("");
      await loadReviews();
    } catch {
      Alert.alert("Error", "Could not delete review");
    } finally {
      setSubmitting(false);
    }
  }

  const showForm = !isOwner && canReview && Boolean(userId);

  return (
    <View className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
      <Text className="text-lg font-bold text-slate-900 dark:text-white">
        Ratings & reviews
      </Text>
      <Text className="text-sm text-slate-500 mt-1">
        See what learners say — no purchase required to read reviews.
      </Text>

      <View className="mt-3 flex-row flex-wrap items-center gap-2">
        <StarRating
          value={averageRating}
          size="md"
          showValue
          reviewCount={reviewCount}
        />
        {instructorBadge ? <InstructorBadge badge={instructorBadge} /> : null}
      </View>

      {instructorReviewCount > 0 ? (
        <Text className="text-sm text-slate-500 mt-2">
          Instructor average: {instructorRatingAvg.toFixed(1)} across {instructorReviewCount}{" "}
          reviews
        </Text>
      ) : null}

      {showForm ? (
        <View className="mt-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
          <Text className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
            {myReview ? "Update your review" : "Write a review"}
          </Text>
          <StarRating value={rating} onChange={setRating} size="lg" />
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Share your learning experience..."
            placeholderTextColor="#94A3B8"
            multiline
            maxLength={2000}
            className="mt-3 min-h-[96px] rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
          />
          <View className="mt-3 gap-2">
            <Button
              title={myReview ? "Update review" : "Submit review"}
              onPress={handleSubmit}
              loading={submitting}
            />
            {myReview ? (
              <Pressable
                onPress={handleDelete}
                disabled={submitting}
                className="items-center py-2"
              >
                <Text className="text-red-500 font-medium">Delete review</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}

      {!showForm && !isOwner ? (
        <Text className="text-sm text-slate-500 mt-4">
          {!userId
            ? "Read what enrolled learners said below. Sign in and enroll to leave your own review."
            : "Read learner feedback below before you buy. Enroll to share your own review."}
        </Text>
      ) : null}

      {loading ? (
        <View className="py-6 items-center">
          <ActivityIndicator color="#0A66C2" />
        </View>
      ) : reviews.length === 0 ? (
        <Text className="text-sm text-slate-500 mt-4">No reviews yet.</Text>
      ) : (
        <View className="mt-4 gap-3">
          {reviews.map((review) => {
            const author = review.user;
            return (
              <View
                key={review._id}
                className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4"
              >
                <View className="flex-row items-start">
                  <Avatar uri={author?.profilePhoto} name={author?.fullName} size={36} />
                  <View className="ml-3 flex-1">
                    <Text className="font-semibold text-slate-900 dark:text-white">
                      {author?.fullName || "Learner"}
                    </Text>
                    <View className="flex-row flex-wrap items-center gap-2 mt-1">
                      <StarRating value={review.rating} size="sm" />
                      <Text className="text-xs text-slate-400">
                        {formatReviewDate(review.createdAt)}
                      </Text>
                    </View>
                    {review.isVerifiedEnrollment ? (
                      <View className="flex-row items-center mt-1">
                        <Ionicons name="checkmark-circle" size={14} color="#10B981" />
                        <Text className="text-xs text-emerald-600 ml-1">Verified enrollment</Text>
                      </View>
                    ) : null}
                    {review.text ? (
                      <Text className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                        {review.text}
                      </Text>
                    ) : null}
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}
