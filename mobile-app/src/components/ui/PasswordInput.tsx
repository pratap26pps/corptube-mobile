import { useState } from "react";
import { Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Input } from "./Input";
import type { TextInputProps } from "react-native";

interface PasswordInputProps extends Omit<TextInputProps, "secureTextEntry"> {
  label: string;
  error?: string;
  required?: boolean;
}

export function PasswordInput({
  label,
  error,
  required,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <View className="relative">
      <Input
        label={label}
        error={error}
        required={required}
        secureTextEntry={!visible}
        autoCapitalize="none"
        className="pr-12"
        {...props}
      />
      <Pressable
        onPress={() => setVisible((v) => !v)}
        accessibilityLabel={visible ? "Hide password" : "Show password"}
        className="absolute right-3 top-[38px] p-2"
      >
        <Ionicons
          name={visible ? "eye-off-outline" : "eye-outline"}
          size={20}
          color="#64748B"
        />
      </Pressable>
    </View>
  );
}
