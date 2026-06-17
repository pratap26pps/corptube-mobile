import { useState, useMemo, useCallback } from "react";
import {
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { MediaPickButton } from "@/components/uploads/MediaPickButton";
import { CategorySelect } from "@/components/uploads/CategorySelect";
import { ListingFeeSection } from "@/components/uploads/ListingFeeSection";
import { uploadImage, uploadVideo } from "@/services/media.service";
import { publishVideo } from "@/services/uploads.service";
import { useAuth } from "@/hooks/useAuth";
import { useFormDraft } from "@/hooks/useFormDraft";
import { FORM_DRAFT_KEYS } from "@/constants/drafts";
import { useListingPayment } from "@/hooks/useListingPayment";
import { ModerationFeedbackPanel } from "@/components/moderation/ModerationFeedbackPanel";
import { ModerationBlockedError, type ModerationFeedback } from "@/types/moderation";
import type { UploadCategory } from "@/constants/uploads";

export default function UploadVideoScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { payListingFee } = useListingPayment();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");
  const [category, setCategory] = useState<UploadCategory | "">("");
  const [allowAds, setAllowAds] = useState(false);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [thumbPreview, setThumbPreview] = useState<string | null>(null);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modFeedback, setModFeedback] = useState<ModerationFeedback | null>(null);

  const draftData = useMemo(
    () => ({
      title,
      description,
      link,
      category,
      allowAds,
      videoPreview,
      videoUrl,
      thumbPreview,
      thumbUrl,
    }),
    [
      title,
      description,
      link,
      category,
      allowAds,
      videoPreview,
      videoUrl,
      thumbPreview,
      thumbUrl,
    ]
  );

  const handleRestoreDraft = useCallback(({ data }: { data: Record<string, unknown> }) => {
    if (typeof data.title === "string") setTitle(data.title);
    if (typeof data.description === "string") setDescription(data.description);
    if (typeof data.link === "string") setLink(data.link);
    if (typeof data.category === "string") setCategory(data.category as UploadCategory);
    if (typeof data.allowAds === "boolean") setAllowAds(data.allowAds);
    if (typeof data.videoPreview === "string") setVideoPreview(data.videoPreview);
    if (typeof data.videoUrl === "string") setVideoUrl(data.videoUrl);
    if (typeof data.thumbPreview === "string") setThumbPreview(data.thumbPreview);
    if (typeof data.thumbUrl === "string") setThumbUrl(data.thumbUrl);
  }, []);

  const { clearDraft } = useFormDraft({
    formKey: FORM_DRAFT_KEYS.videoUpload,
    data: draftData,
    enabled: Boolean(user?.userId),
    onRestore: handleRestoreDraft,
  });

  async function pickVideo() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission needed", "Allow photo library access to upload video.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 0.85,
      videoMaxDuration: 300,
    });
    if (result.canceled || !result.assets[0]) return;

    setVideoPreview(result.assets[0].uri);
    setUploadingVideo(true);
    setError(null);
    try {
      const url = await uploadVideo(result.assets[0].uri);
      setVideoUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Video upload failed");
      setVideoPreview(null);
    } finally {
      setUploadingVideo(false);
    }
  }

  async function pickThumbnail() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
    });
    if (result.canceled || !result.assets[0]) return;

    setThumbPreview(result.assets[0].uri);
    setUploadingThumb(true);
    try {
      const url = await uploadImage(result.assets[0].uri);
      setThumbUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Thumbnail upload failed");
      setThumbPreview(null);
    } finally {
      setUploadingThumb(false);
    }
  }

  async function handlePublish() {
    if (!user?.userId) {
      Alert.alert("Login required", "Please sign in to upload.");
      return;
    }
    if (!title.trim()) return setError("Title is required.");
    if (!description.trim()) return setError("Description is required.");
    if (!category) return setError("Category is required.");
    if (!videoUrl) return setError("Please upload a video.");
    if (!thumbUrl) return setError("Please upload a cover image.");

    setSubmitting(true);
    setError(null);
    setModFeedback(null);
    try {
      const listingPaymentId = await payListingFee({
        contentType: "video",
        price: 0,
        allowAds,
        user,
      });

      await publishVideo({
        userId: user.userId,
        title: title.trim(),
        description: description.trim(),
        keywords: [category],
        userCategory: user.accountType,
        videoUrl,
        thumbnailUrl: thumbUrl,
        allowAds,
        ...(link.trim() ? { link: link.trim() } : {}),
        ...(listingPaymentId ? { listingPaymentId } : {}),
      });

      await clearDraft();
      Alert.alert("Published", "Your video is live!", [
        { text: "OK", onPress: () => router.replace("/(tabs)/home") },
      ]);
    } catch (err) {
      if (err instanceof ModerationBlockedError) {
        setModFeedback(err.feedback);
        setError(err.message);
      } else {
        setError(err instanceof Error ? err.message : "Publish failed");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-slate-50 dark:bg-brand-900"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 24 + insets.bottom }}
        keyboardShouldPersistTaps="handled"
      >
        {modFeedback ? (
          <ModerationFeedbackPanel message={error ?? undefined} feedback={modFeedback} />
        ) : error ? (
          <AlertBanner message={error} variant="error" />
        ) : null}

        <MediaPickButton
          label="Video file *"
          previewUri={videoPreview}
          uploading={uploadingVideo}
          onPress={pickVideo}
          aspect="video"
        />
        <MediaPickButton
          label="Cover image *"
          previewUri={thumbPreview}
          uploading={uploadingThumb}
          onPress={pickThumbnail}
        />

        <Input label="Title" value={title} onChangeText={setTitle} required />
        <Input
          label="Description"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          style={{ minHeight: 100, textAlignVertical: "top" }}
          required
        />
        <CategorySelect value={category} onChange={setCategory} />
        <Input
          label="Link (optional)"
          value={link}
          onChangeText={setLink}
          placeholder="https://your-website.com"
          autoCapitalize="none"
        />

        <ListingFeeSection
          contentType="video"
          allowAds={allowAds}
          onAllowAdsChange={setAllowAds}
        />

        <Button
          title={submitting ? "Publishing..." : "Publish video"}
          onPress={handlePublish}
          loading={submitting}
          className="mt-4"
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
