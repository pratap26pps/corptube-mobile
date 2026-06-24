import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  Image,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { TabScreenWrapper } from "@/components/navigation/TabScreenWrapper";
import { DocumentPreviewModal } from "@/components/shared/DocumentPreviewModal";
import { EventDateTimeField } from "@/components/uploads/EventDateTimeField";
import {
  EVENT_ORGANIZER_TYPES,
  fetchEventOrganizerAccessStatus,
  resubmitEventOrganizerApplication,
  submitEventOrganizerApplication,
  type EventOrganizerType,
} from "@/services/eventOrganizer.service";
import { uploadDocument, uploadImage } from "@/services/media.service";

type PickedDoc = { uri: string; name: string };

function DocPicker({
  label,
  file,
  onPick,
}: {
  label: string;
  file: PickedDoc | null;
  onPick: (file: PickedDoc | null) => void;
}) {
  const [previewOpen, setPreviewOpen] = useState(false);

  async function pick() {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "image/*"],
      copyToCacheDirectory: true,
    });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    onPick({ uri: asset.uri, name: asset.name });
  }

  return (
    <View className="mb-4">
      <Text className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
        {label}
      </Text>
      <Pressable
        onPress={pick}
        className="border border-dashed border-slate-300 dark:border-slate-600 rounded-xl px-4 py-4 bg-white dark:bg-slate-800"
      >
        <Text className="text-brand-500 font-medium text-center">
          {file ? "Change file" : "Upload PDF or image (optional)"}
        </Text>
      </Pressable>
      {file ? (
        <Pressable
          onPress={() => setPreviewOpen(true)}
          className="flex-row items-center justify-center gap-1.5 mt-2 py-2"
        >
          <Ionicons name="eye-outline" size={16} color="#0A66C2" />
          <Text className="text-brand-500 text-sm font-medium">Preview</Text>
        </Pressable>
      ) : null}
      <DocumentPreviewModal
        visible={previewOpen}
        url={file?.uri}
        title={label}
        onClose={() => setPreviewOpen(false)}
      />
    </View>
  );
}

export default function EventOrganizerApplyScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { applicationId } = useLocalSearchParams<{ applicationId?: string }>();

  const statusQuery = useQuery({
    queryKey: ["eventOrganizer", "status"],
    queryFn: fetchEventOrganizerAccessStatus,
  });

  const editApp = statusQuery.data?.applications?.find((a) => a._id === applicationId);

  const [eventType, setEventType] = useState<EventOrganizerType>("event");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [expectedAudience, setExpectedAudience] = useState("");
  const [proposedVenue, setProposedVenue] = useState("");
  const [ticketPrice, setTicketPrice] = useState("");
  const [seatCapacity, setSeatCapacity] = useState("100");
  const [eventStartAt, setEventStartAt] = useState<Date | null>(null);
  const [registrationDeadline, setRegistrationDeadline] = useState<Date | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [supportDoc, setSupportDoc] = useState<PickedDoc | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!editApp) return;
    setEventType(editApp.eventType || "event");
    setTitle(editApp.title || "");
    setDescription(editApp.description || "");
    setExpectedAudience(editApp.expectedAudience || "");
    setProposedVenue(editApp.proposedVenue || "");
    setTicketPrice(editApp.ticketPrice != null ? String(editApp.ticketPrice) : "");
    setSeatCapacity(editApp.seatCapacity != null ? String(editApp.seatCapacity) : "100");
    setEventStartAt(
      editApp.eventStartAt || editApp.proposedDate
        ? new Date(editApp.eventStartAt || editApp.proposedDate!)
        : null
    );
    setRegistrationDeadline(
      editApp.registrationDeadline ? new Date(editApp.registrationDeadline) : null
    );
    setThumbnailUrl(editApp.thumbnailUrl || null);
    setThumbnailPreview(editApp.thumbnailUrl || null);
  }, [editApp]);

  const isResubmit = Boolean(applicationId);

  const mutation = useMutation({
    mutationFn: isResubmit ? resubmitEventOrganizerApplication : submitEventOrganizerApplication,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["eventOrganizer", "status"] });
      Alert.alert(
        isResubmit ? "Proposal resubmitted" : "Proposal submitted",
        isResubmit
          ? "Your updated proposal was sent back to admin for review."
          : "CorpTube admin will review your event. It goes live after approval.",
        [{ text: "OK", onPress: () => router.back() }]
      );
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "Submission failed");
    },
  });

  async function pickThumbnail() {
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

    setThumbnailPreview(result.assets[0].uri);
    setUploading(true);
    try {
      const url = await uploadImage(result.assets[0].uri, "event-thumbnails");
      setThumbnailUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Thumbnail upload failed");
      setThumbnailPreview(null);
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit() {
    setError(null);
    if (!title.trim()) return setError("Proposal title is required.");
    if (description.trim().length < 20) {
      return setError("Provide a detailed pitch (at least 20 characters).");
    }
    if (!thumbnailUrl) return setError("Event thumbnail is required.");
    if (ticketPrice === "" || Number(ticketPrice) < 0) {
      return setError("Enter a valid ticket price (0 for free).");
    }
    if (!eventStartAt) return setError("Event date is required.");
    if (!registrationDeadline) return setError("Registration deadline is required.");
    if (registrationDeadline.getTime() > eventStartAt.getTime()) {
      return setError("Registration deadline must be on or before the event date.");
    }

    setUploading(true);
    try {
      let supportingDocuments;
      if (supportDoc) {
        const url = await uploadDocument(supportDoc.uri, "event-organizer-docs");
        supportingDocuments = [{ url, label: supportDoc.name }];
      }

      await mutation.mutateAsync({
        applicationId: applicationId as string | undefined,
        eventType,
        title: title.trim(),
        description: description.trim(),
        expectedAudience: expectedAudience.trim(),
        proposedVenue: proposedVenue.trim(),
        eventStartAt: eventStartAt.toISOString(),
        registrationDeadline: registrationDeadline.toISOString(),
        thumbnailUrl,
        ticketPrice: Number(ticketPrice),
        seatCapacity: Number(seatCapacity) || 100,
        supportingDocuments,
      });
    } catch {
      // handled in mutation
    } finally {
      setUploading(false);
    }
  }

  return (
    <TabScreenWrapper>
      <ScrollView
        className="flex-1 bg-slate-50 dark:bg-brand-900"
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text className="text-slate-500 dark:text-slate-400 mb-6 leading-5">
          {isResubmit
            ? "Update your rejected proposal and resubmit it to admin."
            : "Submit thumbnail, ticket price, and event details. Admin approval publishes your event live."}
        </Text>

        {error ? <AlertBanner message={error} variant="error" /> : null}

        <Text className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
          Event thumbnail *
        </Text>
        <Pressable
          onPress={pickThumbnail}
          className="mb-4 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
        >
          {thumbnailPreview ? (
            <Image source={{ uri: thumbnailPreview }} className="w-full h-40" resizeMode="cover" />
          ) : (
            <View className="h-40 items-center justify-center">
              <Ionicons name="image-outline" size={28} color="#0A66C2" />
              <Text className="text-brand-500 mt-2 font-medium">Upload thumbnail</Text>
            </View>
          )}
        </Pressable>

        <Text className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
          Type *
        </Text>
        <View className="flex-row flex-wrap gap-2 mb-4">
          {EVENT_ORGANIZER_TYPES.map((t) => (
            <Pressable
              key={t.value}
              onPress={() => setEventType(t.value)}
              className={`px-3 py-2 rounded-full border ${
                eventType === t.value
                  ? "bg-brand-500 border-brand-500"
                  : "bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600"
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  eventType === t.value ? "text-white" : "text-slate-700 dark:text-slate-200"
                }`}
              >
                {t.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Input label="Proposal title" value={title} onChangeText={setTitle} required />
        <Input
          label="Pitch / description"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={5}
          style={{ minHeight: 120, textAlignVertical: "top" }}
          required
        />
        <Input
          label="Ticket price (₹)"
          value={ticketPrice}
          onChangeText={setTicketPrice}
          keyboardType="numeric"
          placeholder="0 for free"
          required
        />
        <Input
          label="Seat capacity"
          value={seatCapacity}
          onChangeText={setSeatCapacity}
          keyboardType="numeric"
          required
        />
        <Input
          label="Expected audience"
          value={expectedAudience}
          onChangeText={setExpectedAudience}
          placeholder="Entrepreneurs, investors, students..."
        />
        <Input
          label="Venue / location"
          value={proposedVenue}
          onChangeText={setProposedVenue}
          placeholder="City or venue"
        />

        <EventDateTimeField
          label="Event date & time"
          value={eventStartAt}
          onChange={setEventStartAt}
          required
          minimumDate={new Date()}
        />
        <EventDateTimeField
          label="Registration deadline"
          value={registrationDeadline}
          onChange={setRegistrationDeadline}
          required
          minimumDate={new Date()}
          maximumDate={eventStartAt ?? undefined}
        />

        <DocPicker label="Supporting document" file={supportDoc} onPick={setSupportDoc} />

        <Button
          title={
            uploading || mutation.isPending
              ? "Submitting..."
              : isResubmit
                ? "Resubmit proposal"
                : "Submit proposal"
          }
          onPress={handleSubmit}
          loading={uploading || mutation.isPending}
          className="mt-2"
        />
      </ScrollView>
    </TabScreenWrapper>
  );
}
