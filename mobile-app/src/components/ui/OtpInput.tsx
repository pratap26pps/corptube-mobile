import { useRef } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
} from "react-native";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  error?: string;
}

export function OtpInput({
  value,
  onChange,
  length = 6,
  error,
}: OtpInputProps) {
  const inputRef = useRef<TextInput>(null);
  const digits = value.padEnd(length, " ").split("").slice(0, length);

  function handleChange(text: string) {
    onChange(text.replace(/\D/g, "").slice(0, length));
  }

  return (
    <View>
      <Pressable
        onPress={() => inputRef.current?.focus()}
        accessibilityRole="button"
        accessibilityLabel="Enter verification code"
        className="flex-row justify-center gap-2"
      >
        {digits.map((digit, index) => (
          <View
            key={index}
            className={`w-12 h-14 rounded-xl border-2 items-center justify-center bg-white dark:bg-slate-800 ${
              error
                ? "border-red-400"
                : digit.trim()
                  ? "border-brand-500"
                  : "border-slate-200 dark:border-slate-600"
            }`}
          >
            <Text className="text-xl font-semibold text-slate-900 dark:text-white">
              {digit.trim() || ""}
            </Text>
          </View>
        ))}
      </Pressable>
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={length}
        accessibilityLabel="Verification code"
        className="absolute opacity-0 h-0 w-0"
        caretHidden
      />
      {error ? (
        <Text className="text-red-500 text-xs mt-2 text-center">{error}</Text>
      ) : null}
    </View>
  );
}
