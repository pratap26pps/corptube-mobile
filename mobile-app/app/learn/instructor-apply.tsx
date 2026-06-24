import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { TabScreenWrapper } from "@/components/navigation/TabScreenWrapper";
import { DocumentPreviewModal } from "@/components/shared/DocumentPreviewModal";
import { submitInstructorApplication } from "@/services/instructor.service";
import { uploadDocument } from "@/services/media.service";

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
        {label} *
      </Text>
      <Pressable
        onPress={pick}
        className="border border-dashed border-slate-300 dark:border-slate-600 rounded-xl px-4 py-4 bg-white dark:bg-slate-800"
      >
        <Text className="text-brand-500 font-medium text-center">
          {file ? "Change file" : "Upload PDF or image"}
        </Text>
        {file ? (
          <Text className="text-xs text-slate-400 text-center mt-2" numberOfLines={1}>
            {file.name}
          </Text>
        ) : null}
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

export default function InstructorApplyScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [tenthPercent, setTenthPercent] = useState("");
  const [twelfthPercent, setTwelfthPercent] = useState("");
  const [graduationPercent, setGraduationPercent] = useState("");
  const [graduationDegree, setGraduationDegree] = useState("");
  const [graduationCollege, setGraduationCollege] = useState("");
  const [tenthDoc, setTenthDoc] = useState<PickedDoc | null>(null);
  const [twelfthDoc, setTwelfthDoc] = useState<PickedDoc | null>(null);
  const [gradDoc, setGradDoc] = useState<PickedDoc | null>(null);
  const [resume, setResume] = useState<PickedDoc | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const mutation = useMutation({
    mutationFn: submitInstructorApplication,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["instructor", "status"] });
      Alert.alert(
        "Application submitted",
        "CorpTube admin will review your profile. You will get studio access after approval.",
        [{ text: "OK", onPress: () => router.back() }]
      );
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "Submission failed");
    },
  });

  async function handleSubmit() {
    setError(null);
    if (!tenthDoc || !twelfthDoc || !gradDoc || !resume) {
      setError("Upload all required documents and resume.");
      return;
    }

    setUploading(true);
    try {
      const [tenthUrl, twelfthUrl, gradUrl, resumeUrl] = await Promise.all([
        uploadDocument(tenthDoc.uri),
        uploadDocument(twelfthDoc.uri),
        uploadDocument(gradDoc.uri),
        uploadDocument(resume.uri),
      ]);

      await mutation.mutateAsync({
        tenthPercent: Number(tenthPercent),
        twelfthPercent: Number(twelfthPercent),
        graduationPercent: Number(graduationPercent),
        graduationDegree: graduationDegree.trim(),
        graduationCollege: graduationCollege.trim(),
        tenthDocument: { url: tenthUrl, label: "10th marksheet" },
        twelfthDocument: { url: twelfthUrl, label: "12th marksheet" },
        graduationDocument: { url: gradUrl, label: "Graduation certificate" },
        resume: { url: resumeUrl, label: "Resume" },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  const busy = uploading || mutation.isPending;

  return (
    <TabScreenWrapper>
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Text className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Become an instructor
        </Text>
        <Text className="text-slate-500 mb-6 leading-5">
          Submit your academic scores, certificates, and resume. After admin approval you can open
          Instructor Studio and create programs.
        </Text>

        <AlertBanner message={error ?? ""} />

        <View className="flex-row gap-3">
          <View className="flex-1">
            <Input label="10th (%)" value={tenthPercent} onChangeText={setTenthPercent} keyboardType="numeric" />
          </View>
          <View className="flex-1">
            <Input label="12th (%)" value={twelfthPercent} onChangeText={setTwelfthPercent} keyboardType="numeric" />
          </View>
        </View>
        <Input
          label="Graduation (%)"
          value={graduationPercent}
          onChangeText={setGraduationPercent}
          keyboardType="numeric"
          className="mt-3"
        />
        <Input
          label="Degree"
          value={graduationDegree}
          onChangeText={setGraduationDegree}
          placeholder="e.g. B.Tech CSE"
          className="mt-3"
        />
        <Input
          label="College / University"
          value={graduationCollege}
          onChangeText={setGraduationCollege}
          className="mt-3"
        />

        <View className="mt-4">
          <DocPicker label="10th marksheet" file={tenthDoc} onPick={setTenthDoc} />
          <DocPicker label="12th marksheet" file={twelfthDoc} onPick={setTwelfthDoc} />
          <DocPicker label="Graduation certificate" file={gradDoc} onPick={setGradDoc} />
          <DocPicker label="Resume" file={resume} onPick={setResume} />
        </View>

        {busy ? (
          <View className="items-center py-4">
            <ActivityIndicator color="#0A66C2" />
            <Text className="text-slate-400 mt-2">Uploading & submitting…</Text>
          </View>
        ) : (
          <Button title="Submit for review" onPress={handleSubmit} size="lg" className="mt-2" />
        )}
      </ScrollView>
    </TabScreenWrapper>
  );
}
