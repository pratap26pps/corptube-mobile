import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { Stack } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { MonetizationLockedBanner } from "@/components/monetization/MonetizationLockedBanner";
import {
  fetchMonetizationStatus,
  fetchBankVerification,
  submitBankVerification,
} from "@/services/monetization.service";
import { uploadProfileImage } from "@/services/profile.service";
import { MONETIZATION_QUERY_KEYS } from "@/constants/monetization";
import { useAuth } from "@/hooks/useAuth";

const STATUS_COLORS: Record<string, string> = {
  pending: "text-amber-600",
  approved: "text-emerald-600",
  rejected: "text-red-600",
  resubmit_required: "text-orange-600",
};

export default function BankScreen() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: user?.fullName ?? "",
    mobile: "",
    email: user?.email ?? "",
    accountHolderName: "",
    bankName: "",
    accountNumber: "",
    confirmAccountNumber: "",
    ifscCode: "",
    branchName: "",
    panCardUrl: "",
    passbookUrl: "",
  });

  const statusQuery = useQuery({
    queryKey: MONETIZATION_QUERY_KEYS.status,
    queryFn: fetchMonetizationStatus,
  });

  const bankQuery = useQuery({
    queryKey: MONETIZATION_QUERY_KEYS.bank,
    queryFn: fetchBankVerification,
    enabled: !!statusQuery.data?.isEligible,
  });

  useEffect(() => {
    const b = bankQuery.data?.bank;
    if (!b) return;
    setForm((prev) => ({
      ...prev,
      fullName: b.personalInfo?.fullName ?? prev.fullName,
      mobile: b.personalInfo?.mobile ?? prev.mobile,
      email: b.personalInfo?.email ?? prev.email,
      accountHolderName: b.bankInfo?.accountHolderName ?? prev.accountHolderName,
      bankName: b.bankInfo?.bankName ?? prev.bankName,
      ifscCode: b.bankInfo?.ifscCode ?? prev.ifscCode,
      branchName: b.bankInfo?.branchName ?? prev.branchName,
    }));
  }, [bankQuery.data]);

  const submitMutation = useMutation({
    mutationFn: () =>
      submitBankVerification({
        personalInfo: {
          fullName: form.fullName,
          mobile: form.mobile,
          email: form.email,
        },
        bankInfo: {
          accountHolderName: form.accountHolderName,
          bankName: form.bankName,
          accountNumber: form.accountNumber,
          confirmAccountNumber: form.confirmAccountNumber,
          ifscCode: form.ifscCode,
          branchName: form.branchName,
        },
        documents: {
          panCardUrl: form.panCardUrl || undefined,
          passbookUrl: form.passbookUrl || undefined,
        },
      }),
    onSuccess: () => {
      setError(null);
      queryClient.invalidateQueries({ queryKey: MONETIZATION_QUERY_KEYS.bank });
      queryClient.invalidateQueries({ queryKey: MONETIZATION_QUERY_KEYS.status });
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "Submission failed");
    },
  });

  async function pickDoc(field: "panCardUrl" | "passbookUrl") {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (result.canceled || !result.assets[0]) return;
    try {
      const url = await uploadProfileImage(result.assets[0].uri);
      setForm((prev) => ({ ...prev, [field]: url }));
    } catch {
      setError("Document upload failed");
    }
  }

  const status = statusQuery.data;
  const bankStatus = bankQuery.data?.bank?.status;

  return (
    <>
      <Stack.Screen options={{ title: "Bank Verification", headerShown: true }} />
      <ScrollView
        className="flex-1 bg-slate-50 dark:bg-brand-900"
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        {statusQuery.isLoading ? (
          <ActivityIndicator color="#0A66C2" className="mt-12" />
        ) : (
          <>
            {status && !status.isEligible ? (
              <MonetizationLockedBanner status={status} />
            ) : (
              <>
                {bankStatus ? (
                  <View className="bg-white dark:bg-slate-800 rounded-xl p-4 mb-4 border border-slate-100 dark:border-slate-700">
                    <Text className="text-sm text-slate-500">Verification status</Text>
                    <Text
                      className={`font-semibold capitalize mt-1 ${
                        STATUS_COLORS[bankStatus] ?? "text-slate-900"
                      }`}
                    >
                      {bankStatus.replace("_", " ")}
                    </Text>
                    {bankQuery.data?.bank?.rejectionReason ? (
                      <Text className="text-sm text-red-500 mt-2">
                        {bankQuery.data.bank.rejectionReason}
                      </Text>
                    ) : null}
                  </View>
                ) : null}

                <Input
                  label="Full name"
                  value={form.fullName}
                  onChangeText={(v) => setForm((p) => ({ ...p, fullName: v }))}
                />
                <Input
                  label="Mobile"
                  value={form.mobile}
                  onChangeText={(v) => setForm((p) => ({ ...p, mobile: v }))}
                  keyboardType="phone-pad"
                />
                <Input
                  label="Account holder name"
                  value={form.accountHolderName}
                  onChangeText={(v) => setForm((p) => ({ ...p, accountHolderName: v }))}
                />
                <Input
                  label="Bank name"
                  value={form.bankName}
                  onChangeText={(v) => setForm((p) => ({ ...p, bankName: v }))}
                />
                <Input
                  label="Account number"
                  value={form.accountNumber}
                  onChangeText={(v) => setForm((p) => ({ ...p, accountNumber: v }))}
                  keyboardType="number-pad"
                  secureTextEntry
                />
                <Input
                  label="Confirm account number"
                  value={form.confirmAccountNumber}
                  onChangeText={(v) =>
                    setForm((p) => ({ ...p, confirmAccountNumber: v }))
                  }
                  keyboardType="number-pad"
                  secureTextEntry
                />
                <Input
                  label="IFSC code"
                  value={form.ifscCode}
                  onChangeText={(v) => setForm((p) => ({ ...p, ifscCode: v.toUpperCase() }))}
                  autoCapitalize="characters"
                />
                <Input
                  label="Branch"
                  value={form.branchName}
                  onChangeText={(v) => setForm((p) => ({ ...p, branchName: v }))}
                />

                <View className="flex-row gap-3 mb-4">
                  <Pressable
                    onPress={() => pickDoc("panCardUrl")}
                    className="flex-1 py-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 items-center"
                  >
                    <Text className="text-brand-500 text-sm font-medium">
                      {form.panCardUrl ? "PAN uploaded ✓" : "Upload PAN"}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => pickDoc("passbookUrl")}
                    className="flex-1 py-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 items-center"
                  >
                    <Text className="text-brand-500 text-sm font-medium">
                      {form.passbookUrl ? "Passbook ✓" : "Upload passbook"}
                    </Text>
                  </Pressable>
                </View>

                {error ? <AlertBanner message={error} /> : null}

                <Button
                  title="Submit for verification"
                  onPress={() => submitMutation.mutate()}
                  loading={submitMutation.isPending}
                />
              </>
            )}
          </>
        )}
      </ScrollView>
    </>
  );
}
