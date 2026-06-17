import { useState } from "react";
import { View, Text, Pressable, Platform } from "react-native";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { formatEventDateTime } from "@/utils/eventRegistration";

interface EventDateTimeFieldProps {
  label: string;
  value: Date | null;
  onChange: (date: Date) => void;
  required?: boolean;
  minimumDate?: Date;
  maximumDate?: Date;
}

export function EventDateTimeField({
  label,
  value,
  onChange,
  required,
  minimumDate,
  maximumDate,
}: EventDateTimeFieldProps) {
  const [showPicker, setShowPicker] = useState(false);

  function handleChange(_event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === "android") setShowPicker(false);
    if (selected) onChange(selected);
  }

  return (
    <View className="mb-4">
      <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
        {label}
        {required ? <Text className="text-red-500"> *</Text> : null}
      </Text>
      <Pressable
        onPress={() => setShowPicker(true)}
        className="border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 bg-white dark:bg-slate-800"
      >
        <Text
          className={
            value
              ? "text-slate-900 dark:text-white"
              : "text-slate-400 dark:text-slate-500"
          }
        >
          {value ? formatEventDateTime(value.toISOString()) : "Tap to select date & time"}
        </Text>
      </Pressable>

      {showPicker ? (
        <DateTimePicker
          value={value ?? new Date()}
          mode="datetime"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          onChange={handleChange}
        />
      ) : null}

      {Platform.OS === "ios" && showPicker ? (
        <Pressable
          onPress={() => setShowPicker(false)}
          className="mt-2 self-end px-3 py-1.5 rounded-lg bg-brand-500"
        >
          <Text className="text-white font-semibold text-sm">Done</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
