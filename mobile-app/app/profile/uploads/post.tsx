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
import { uploadImage } from "@/services/media.service";
import { publishPost } from "@/services/uploads.service";
import { useAuth } from "@/hooks/useAuth";
import { useFormDraft } from "@/hooks/useFormDraft";
import { FORM_DRAFT_KEYS } from "@/constants/drafts";
import { useListingPayment } from "@/hooks/useListingPayment";
import { ModerationFeedbackPanel } from "@/components/moderation/ModerationFeedbackPanel";
import { ModerationBlockedError, type ModerationFeedback } from "@/types/moderation";
import type { UploadCategory } from "@/constants/uploads";

export default function UploadPostScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { payListingFee } = useListingPayment();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");
  const [category, setCategory] = useState<UploadCategory | "">("");
  const [allowAds, setAllowAds] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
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
      imagePreview,
      imageUrl,
    }),
    [title, description, link, category, allowAds, imagePreview, imageUrl]
  );

  const handleRestoreDraft = useCallback(({ data }: { data: Record<string, unknown> }) => {
    if (typeof data.title === "string") setTitle(data.title);
    if (typeof data.description === "string") setDescription(data.description);
    if (typeof data.link === "string") setLink(data.link);
    if (typeof data.category === "string") setCategory(data.category as UploadCategory);
    if (typeof data.allowAds === "boolean") setAllowAds(data.allowAds);
    if (typeof data.imagePreview === "string") setImagePreview(data.imagePreview);
    if (typeof data.imageUrl === "string") setImageUrl(data.imageUrl);
  }, []);

  const { clearDraft } = useFormDraft({
    formKey: FORM_DRAFT_KEYS.postUpload,
    data: draftData,
    enabled: Boolean(user?.userId),
    onRestore: handleRestoreDraft,
  });

  async function pickImage() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission needed", "Allow photo library access to upload.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
    });
    if (result.canceled || !result.assets[0]) return;

    setImagePreview(result.assets[0].uri);
    setUploading(true);
    setError(null);
    try {
      const url = await uploadImage(result.assets[0].uri);
      setImageUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
      setImagePreview(null);
    } finally {
      setUploading(false);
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
    if (!imageUrl) return setError("Please upload an image.");

    setSubmitting(true);
    setError(null);
    setModFeedback(null);
    try {
      const listingPaymentId = await payListingFee({
        contentType: "post",
        price: 0,
        allowAds,
        user,
      });

      await publishPost({
        userId: user.userId,
        title: title.trim(),
        description: description.trim(),
        keywords: [category],
        userCategory: user.accountType,
        imageUrl,
        allowAds,
        ...(link.trim() ? { link: link.trim() } : {}),
        ...(listingPaymentId ? { listingPaymentId } : {}),
      });

      await clearDraft();
      Alert.alert("Published", "Your post is live!", [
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
          label="Post image *"
          previewUri={imagePreview}
          uploading={uploading}
          onPress={pickImage}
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
          contentType="post"
          allowAds={allowAds}
          onAllowAdsChange={setAllowAds}
        />

        <Button
          title={submitting ? "Publishing..." : "Publish post"}
          onPress={handlePublish}
          loading={submitting}
          className="mt-4"
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
