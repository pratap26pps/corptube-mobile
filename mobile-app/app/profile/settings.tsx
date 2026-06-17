import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import { Stack } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useAppDispatch } from "@/store";
import { setUser } from "@/store/slices/authSlice";
import { useAuth } from "@/hooks/useAuth";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Button } from "@/components/ui/Button";
import { AlertBanner } from "@/components/ui/AlertBanner";
import {
  updateProfile,
  updatePassword,
  uploadProfileImage,
} from "@/services/profile.service";

export default function SettingsScreen() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [portfolio, setPortfolio] = useState(user?.portfolio ?? "");
  const [profilePhoto, setProfilePhoto] = useState(user?.profilePhoto ?? "");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled || !result.assets[0]) return;

    setUploading(true);
    setProfileError(null);
    try {
      const url = await uploadProfileImage(result.assets[0].uri);
      setProfilePhoto(url);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveProfile() {
    setSaving(true);
    setProfileError(null);
    setProfileSuccess(false);
    try {
      const updated = await updateProfile({
        fullName: fullName.trim(),
        portfolio: portfolio.trim(),
        profilePhoto,
      });
      dispatch(setUser(updated));
      setProfileSuccess(true);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword() {
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }
    setPasswordSaving(true);
    setPasswordError(null);
    setPasswordSuccess(false);
    try {
      await updatePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setPasswordSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : "Password update failed");
    } finally {
      setPasswordSaving(false);
    }
  }

  return (
    <>
      <Stack.Screen options={{ title: "Settings", headerShown: true }} />
      <ScrollView
        className="flex-1 bg-slate-50 dark:bg-brand-900"
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text className="text-lg font-bold text-slate-900 dark:text-white mb-4">
          Update Profile
        </Text>

        <View className="items-center mb-6">
          <Pressable onPress={pickImage} disabled={uploading}>
            {profilePhoto ? (
              <Image
                source={{ uri: profilePhoto }}
                style={{ width: 96, height: 96, borderRadius: 48 }}
              />
            ) : (
              <View className="w-24 h-24 rounded-full bg-slate-200 dark:bg-slate-700 items-center justify-center">
                <Text className="text-3xl text-slate-400">
                  {fullName?.[0]?.toUpperCase() ?? "?"}
                </Text>
              </View>
            )}
            {uploading ? (
              <ActivityIndicator className="mt-2" color="#0A66C2" />
            ) : (
              <Text className="text-brand-500 text-sm mt-2 font-medium">
                Change photo
              </Text>
            )}
          </Pressable>
        </View>

        <Input
          label="Full Name"
          value={fullName}
          onChangeText={setFullName}
          placeholder="Your name"
        />
        <Input
          label="Portfolio Link"
          value={portfolio}
          onChangeText={setPortfolio}
          placeholder="https://..."
          autoCapitalize="none"
        />

        {profileError ? <AlertBanner message={profileError} /> : null}
        {profileSuccess ? (
          <Text className="text-emerald-600 text-sm mb-4">
            Profile updated successfully
          </Text>
        ) : null}

        <Button title="Save Profile" onPress={handleSaveProfile} loading={saving} />

        <View className="h-px bg-slate-200 dark:bg-slate-700 my-8" />

        <Text className="text-lg font-bold text-slate-900 dark:text-white mb-4">
          Change Password
        </Text>

        <PasswordInput
          label="Current Password"
          value={currentPassword}
          onChangeText={setCurrentPassword}
        />
        <PasswordInput
          label="New Password"
          value={newPassword}
          onChangeText={setNewPassword}
        />
        <PasswordInput
          label="Confirm Password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />

        {passwordError ? <AlertBanner message={passwordError} /> : null}
        {passwordSuccess ? (
          <Text className="text-emerald-600 text-sm mb-4">
            Password updated successfully
          </Text>
        ) : null}

        <Button
          title="Update Password"
          onPress={handleChangePassword}
          loading={passwordSaving}
          variant="secondary"
        />

        <Pressable
          onPress={() =>
            Alert.alert(
              "Delete Account",
              "Account deletion is available on the web app. Contact support for assistance."
            )
          }
          className="mt-8 items-center py-3"
        >
          <Text className="text-red-500 font-medium">Delete Account</Text>
        </Pressable>
      </ScrollView>
    </>
  );
}
