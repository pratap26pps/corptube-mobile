import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import type { RefObject } from "react";
import type { View } from "react-native";

export async function shareTicketImage(
  viewRef: RefObject<View | null>,
  _fileName: string
): Promise<void> {
  const uri = await captureRef(viewRef, {
    format: "png",
    quality: 1,
    result: "tmpfile",
  });

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    throw new Error("Sharing is not available on this device");
  }

  await Sharing.shareAsync(uri, {
    mimeType: "image/png",
    dialogTitle: "Download ticket",
    UTI: "public.png",
  });
}

export function waitForNextFrame(ms = 120): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
