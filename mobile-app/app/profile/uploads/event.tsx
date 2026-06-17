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
import { EventDateTimeField } from "@/components/uploads/EventDateTimeField";
import { uploadImage } from "@/services/media.service";
import { publishEvent } from "@/services/uploads.service";
import { useAuth } from "@/hooks/useAuth";
import { useFormDraft } from "@/hooks/useFormDraft";
import { FORM_DRAFT_KEYS } from "@/constants/drafts";
import { ModerationFeedbackPanel } from "@/components/moderation/ModerationFeedbackPanel";
import { ModerationBlockedError, type ModerationFeedback } from "@/types/moderation";
import type { UploadCategory } from "@/constants/uploads";

export default function UploadEventScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [price, setPrice] = useState("");
  const [seatCapacity, setSeatCapacity] = useState("100");
  const [eventStartAt, setEventStartAt] = useState<Date | null>(null);
  const [registrationDeadline, setRegistrationDeadline] = useState<Date | null>(null);
  const [category, setCategory] = useState<UploadCategory | "">("");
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
      address,
      price,
      seatCapacity,
      category,
      imagePreview,
      imageUrl,
      eventStartAt: eventStartAt?.toISOString() ?? null,
      registrationDeadline: registrationDeadline?.toISOString() ?? null,
    }),
    [
      title,
      description,
      address,
      price,
      seatCapacity,
      category,
      imagePreview,
      imageUrl,
      eventStartAt,
      registrationDeadline,
    ]
  );

  const handleRestoreDraft = useCallback(
    ({ data }: { data: Record<string, unknown>; step: number }) => {
      if (typeof data.title === "string") setTitle(data.title);
      if (typeof data.description === "string") setDescription(data.description);
      if (typeof data.address === "string") setAddress(data.address);
      if (typeof data.price === "string") setPrice(data.price);
      if (data.price != null && typeof data.price !== "string") setPrice(String(data.price));
      if (data.seatCapacity != null) setSeatCapacity(String(data.seatCapacity));
      if (typeof data.category === "string") setCategory(data.category as UploadCategory);
      if (typeof data.imagePreview === "string") setImagePreview(data.imagePreview);
      if (typeof data.imageUrl === "string") setImageUrl(data.imageUrl);
      if (typeof data.eventStartAt === "string") setEventStartAt(new Date(data.eventStartAt));
      if (typeof data.registrationDeadline === "string") {
        setRegistrationDeadline(new Date(data.registrationDeadline));
      }
    },
    []
  );

  const { clearDraft } = useFormDraft({
    formKey: FORM_DRAFT_KEYS.eventUpload,
    data: draftData,
    enabled: Boolean(user?.userId),
    onRestore: handleRestoreDraft,
  });

  async function pickImage() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission needed", "Allow photo library access.");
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
    if (!address.trim()) return setError("Venue address is required.");
    if (price === "") return setError("Ticket price is required (use 0 for free).");
    if (Number(price) < 0 || Number.isNaN(Number(price))) return setError("Invalid ticket price.");
    if (!seatCapacity || Number(seatCapacity) < 1) return setError("Seat capacity must be at least 1.");
    if (!eventStartAt) return setError("Event date & time is required.");
    if (!registrationDeadline) return setError("Registration deadline is required.");
    if (registrationDeadline.getTime() > eventStartAt.getTime()) {
      return setError("Registration deadline must be on or before the event date.");
    }
    if (!imageUrl) return setError("Please upload an event image.");

    setSubmitting(true);
    setError(null);
    setModFeedback(null);
    try {
      await publishEvent({
        userId: user.userId,
        title: title.trim(),
        description: description.trim(),
        imageUrl,
        price: Number(price),
        seatCapacity: Number(seatCapacity),
        seatsSold: 0,
        eventStartAt: eventStartAt.toISOString(),
        registrationDeadline: registrationDeadline.toISOString(),
        address: address.trim(),
        ...(category ? { keywords: [category] } : {}),
        userCategory: user.accountType,
      });

      await clearDraft();
      Alert.alert("Published", "Your event is live!", [
        { text: "OK", onPress: () => router.replace("/(tabs)/events") },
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
          label="Event banner *"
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
        <CategorySelect
          value={category}
          onChange={setCategory}
          label="Category (optional)"
          required={false}
        />

        <Input
          label="Venue address"
          value={address}
          onChangeText={setAddress}
          required
          placeholder="Event location"
        />

        <EventDateTimeField
          label="Date of event"
          value={eventStartAt}
          onChange={setEventStartAt}
          required
          minimumDate={new Date()}
        />
        <EventDateTimeField
          label="Last date & time for registration"
          value={registrationDeadline}
          onChange={setRegistrationDeadline}
          required
          minimumDate={new Date()}
          maximumDate={eventStartAt ?? undefined}
        />

        <Input
          label="Ticket price (₹)"
          value={price}
          onChangeText={setPrice}
          keyboardType="numeric"
          placeholder="0 for free events"
          required
        />
        <Input
          label="Seat capacity"
          value={seatCapacity}
          onChangeText={setSeatCapacity}
          keyboardType="numeric"
          required
        />

        <Button
          title={submitting ? "Publishing..." : "Publish event"}
          onPress={handlePublish}
          loading={submitting}
          className="mt-2"
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
