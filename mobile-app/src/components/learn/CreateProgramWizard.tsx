import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { uploadVideo } from "@/services/media.service";
import { createProgram } from "@/services/instructor.service";

type LessonDraft = {
  title: string;
  type: "video" | "text";
  videoUrl: string;
  videoPreview?: string;
};

type ModuleDraft = {
  title: string;
  lessons: LessonDraft[];
};

type LessonUploadState = {
  mi: number;
  li: number;
  progress: number;
};

const STEPS = ["Basics", "Curriculum"] as const;

const emptyLesson = (): LessonDraft => ({
  title: "",
  type: "video",
  videoUrl: "",
});

const emptyModule = (): ModuleDraft => ({
  title: "",
  lessons: [emptyLesson()],
});

export function CreateProgramWizard({
  onClose,
  onSuccess,
}: {
  onClose?: () => void;
  onSuccess?: () => void;
}) {
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [modules, setModules] = useState<ModuleDraft[]>([emptyModule()]);
  const [lessonUpload, setLessonUpload] = useState<LessonUploadState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formLocked = lessonUpload !== null || submitting;

  function updateModule(mi: number, field: keyof ModuleDraft, value: string) {
    setModules((prev) => {
      const next = [...prev];
      next[mi] = { ...next[mi], [field]: value };
      return next;
    });
  }

  function updateLesson(
    mi: number,
    li: number,
    field: keyof LessonDraft,
    value: string
  ) {
    setModules((prev) => {
      const next = [...prev];
      const lessons = [...next[mi].lessons];
      lessons[li] = { ...lessons[li], [field]: value };
      next[mi] = { ...next[mi], lessons };
      return next;
    });
  }

  function addModule() {
    setModules((prev) => [...prev, emptyModule()]);
  }

  function addLesson(mi: number) {
    setModules((prev) => {
      const next = [...prev];
      next[mi] = {
        ...next[mi],
        lessons: [...next[mi].lessons, emptyLesson()],
      };
      return next;
    });
  }

  function removeLesson(mi: number, li: number) {
    setModules((prev) => {
      const next = [...prev];
      const lessons = next[mi].lessons.filter((_, index) => index !== li);
      next[mi] = {
        ...next[mi],
        lessons: lessons.length ? lessons : [emptyLesson()],
      };
      return next;
    });
  }

  async function pickLessonVideo(mi: number, li: number) {
    if (formLocked) return;

    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission needed", "Allow photo library access to upload video.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 0.85,
      videoMaxDuration: 600,
    });
    if (result.canceled || !result.assets[0]) return;

    const asset = result.assets[0];
    updateLesson(mi, li, "videoPreview", asset.uri);
    setLessonUpload({ mi, li, progress: 0 });
    setError(null);

    try {
      const url = await uploadVideo(asset.uri, "videos", (progress) => {
        setLessonUpload({ mi, li, progress });
      });
      updateLesson(mi, li, "videoUrl", url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Video upload failed");
      updateLesson(mi, li, "videoPreview", "");
      updateLesson(mi, li, "videoUrl", "");
    } finally {
      setLessonUpload(null);
    }
  }

  function canNext() {
    if (step === 0) {
      return Boolean(title.trim() && description.trim());
    }
    return modules.some(
      (module) => module.title.trim() && module.lessons.some((lesson) => lesson.title.trim())
    );
  }

  async function handleSubmit() {
    setError(null);
    if (!title.trim() || !description.trim()) {
      setError("Title and description are required.");
      return;
    }

    setSubmitting(true);
    try {
      await createProgram({
        title: title.trim(),
        topic: topic.trim() || "general",
        description: description.trim(),
        category: "other",
        level: "beginner",
        isPaid: false,
        coinsPrice: 0,
        modules: modules.map((module) => ({
          title: module.title.trim(),
          lessons: module.lessons
            .filter((lesson) => lesson.title.trim())
            .map((lesson) => ({
              title: lesson.title.trim(),
              type: lesson.type,
              videoUrl: lesson.videoUrl,
              content: "",
              duration: 0,
            })),
        })),
      });
      Alert.alert("Program created", "Your skill program is live.", [
        { text: "OK", onPress: () => onSuccess?.() },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create program");
    } finally {
      setSubmitting(false);
    }
  }

  const isLessonUploading = (mi: number, li: number) =>
    lessonUpload?.mi === mi && lessonUpload?.li === li;

  return (
    <ScrollView
      className="flex-1 bg-slate-50 dark:bg-brand-900"
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      keyboardShouldPersistTaps="handled"
    >
      <View className="flex-row gap-2 mb-6 flex-wrap">
        {STEPS.map((label, index) => (
          <View
            key={label}
            className={`px-3 py-1.5 rounded-full ${
              index === step
                ? "bg-brand-600"
                : index < step
                  ? "bg-brand-100 dark:bg-brand-900/40"
                  : "bg-slate-200 dark:bg-slate-700"
            }`}
          >
            <Text
              className={`text-xs font-medium ${
                index === step
                  ? "text-white"
                  : index < step
                    ? "text-brand-700 dark:text-brand-200"
                    : "text-slate-500"
              }`}
            >
              {label}
            </Text>
          </View>
        ))}
      </View>

      {error ? <AlertBanner message={error} variant="error" /> : null}

      {step === 0 ? (
        <View>
          <Text className="text-lg font-bold text-slate-900 dark:text-white mb-4">
            Program basics
          </Text>
          <Input
            label="Program title"
            required
            value={title}
            onChangeText={setTitle}
            editable={!formLocked}
          />
          <Input
            label="Topic"
            value={topic}
            onChangeText={setTopic}
            placeholder="e.g. Web development"
            editable={!formLocked}
          />
          <Input
            label="Description"
            required
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            style={{ minHeight: 100, textAlignVertical: "top" }}
            editable={!formLocked}
          />
        </View>
      ) : (
        <View>
          <Text className="text-lg font-bold text-slate-900 dark:text-white mb-2">
            Modules & lessons
          </Text>
          {lessonUpload ? (
            <View className="mb-4 rounded-xl border border-brand-200 dark:border-brand-700 bg-brand-50 dark:bg-brand-900/20 px-4 py-3">
              <Text className="text-sm text-brand-700 dark:text-brand-200">
                Uploading lesson video… {lessonUpload.progress}%. Other fields are disabled until
                upload completes.
              </Text>
              <View className="h-2 rounded-full bg-brand-100 dark:bg-brand-900/40 mt-2 overflow-hidden">
                <View
                  className="h-full bg-brand-600"
                  style={{ width: `${Math.max(lessonUpload.progress, 4)}%` }}
                />
              </View>
            </View>
          ) : null}

          {modules.map((module, mi) => (
            <View
              key={`module-${mi}`}
              className="mb-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4"
            >
              <Input
                label={`Module ${mi + 1} title`}
                required
                value={module.title}
                onChangeText={(value) => updateModule(mi, "title", value)}
                editable={!formLocked}
              />

              {module.lessons.map((lesson, li) => (
                <View
                  key={`lesson-${mi}-${li}`}
                  className="mt-2 pl-3 border-l-2 border-brand-300"
                >
                  <Input
                    label={`Lesson ${li + 1} title`}
                    required
                    value={lesson.title}
                    onChangeText={(value) => updateLesson(mi, li, "title", value)}
                    editable={!formLocked}
                  />

                  {lesson.type === "video" ? (
                    <View className="mb-4">
                      <Input
                        label="Video URL"
                        hint="Paste a YouTube link or upload from your device"
                        value={lesson.videoUrl}
                        onChangeText={(value) => updateLesson(mi, li, "videoUrl", value)}
                        placeholder="https://youtube.com/..."
                        autoCapitalize="none"
                        editable={!formLocked}
                      />

                      <Pressable
                        onPress={() => pickLessonVideo(mi, li)}
                        disabled={formLocked}
                        className={`flex-row items-center gap-2 rounded-xl border px-4 py-3 ${
                          formLocked
                            ? "border-slate-200 dark:border-slate-700 opacity-50"
                            : "border-brand-200 dark:border-brand-700 bg-brand-50 dark:bg-brand-900/20"
                        }`}
                      >
                        <Ionicons name="cloud-upload-outline" size={18} color="#0A66C2" />
                        <Text className="text-brand-600 dark:text-brand-300 font-medium text-sm">
                          {lesson.videoUrl ? "Replace video from device" : "Upload video from device"}
                        </Text>
                      </Pressable>

                      {isLessonUploading(mi, li) ? (
                        <View className="mt-3">
                          <View className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                            <View
                              className="h-full bg-brand-600"
                              style={{ width: `${Math.max(lessonUpload?.progress ?? 0, 4)}%` }}
                            />
                          </View>
                          <Text className="text-xs text-slate-500 mt-1">
                            Uploading… {lessonUpload?.progress ?? 0}%
                          </Text>
                        </View>
                      ) : null}

                      {lesson.videoUrl && !isLessonUploading(mi, li) ? (
                        <Text className="text-xs text-green-600 mt-2">✓ Video ready</Text>
                      ) : null}
                    </View>
                  ) : null}

                  <Pressable
                    onPress={() => removeLesson(mi, li)}
                    disabled={formLocked}
                    className="self-start mb-2"
                  >
                    <Text className={`text-sm ${formLocked ? "text-slate-400" : "text-red-500"}`}>
                      Remove lesson
                    </Text>
                  </Pressable>
                </View>
              ))}

              <Button
                title="Add lesson"
                variant="secondary"
                onPress={() => addLesson(mi)}
                disabled={formLocked}
                className="mt-2"
              />
            </View>
          ))}

          <Button
            title="Add module"
            variant="secondary"
            onPress={addModule}
            disabled={formLocked}
            className="mb-4"
          />
        </View>
      )}

      <View className="flex-row justify-between mt-4 gap-3">
        <Button
          title={step > 0 ? "Back" : "Cancel"}
          variant="secondary"
          onPress={() => (step > 0 ? setStep(step - 1) : onClose?.())}
          disabled={formLocked}
          className="flex-1"
        />
        {step < STEPS.length - 1 ? (
          <Button
            title="Next"
            onPress={() => setStep(step + 1)}
            disabled={!canNext() || formLocked}
            className="flex-1"
          />
        ) : (
          <Button
            title={submitting ? "Publishing…" : "Publish program"}
            onPress={handleSubmit}
            loading={submitting}
            disabled={!canNext() || formLocked}
            className="flex-1"
          />
        )}
      </View>
    </ScrollView>
  );
}
