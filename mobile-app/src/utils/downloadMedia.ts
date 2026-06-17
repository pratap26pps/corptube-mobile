import * as FileSystem from "expo-file-system/legacy";
import * as MediaLibrary from "expo-media-library";
import * as Sharing from "expo-sharing";

export type SavableMediaType = "image" | "video";

function guessExtension(uri: string, mediaType: SavableMediaType): string {
  const clean = uri.split("?")[0] ?? uri;
  const match = clean.match(/\.([a-zA-Z0-9]+)$/);
  if (match?.[1]) return match[1].toLowerCase();
  return mediaType === "image" ? "jpg" : "mp4";
}

function mimeForExtension(ext: string, mediaType: SavableMediaType): string {
  if (mediaType === "video") {
    if (ext === "mov") return "video/quicktime";
    if (ext === "webm") return "video/webm";
    return "video/mp4";
  }
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  if (ext === "gif") return "image/gif";
  return "image/jpeg";
}

async function resolveLocalFile(uri: string, mediaType: SavableMediaType): Promise<string> {
  if (uri.startsWith("file://") || uri.startsWith("content://")) {
    return uri;
  }

  const ext = guessExtension(uri, mediaType);
  const target = `${FileSystem.cacheDirectory}corptube_${Date.now()}.${ext}`;
  const result = await FileSystem.downloadAsync(uri, target);
  return result.uri;
}

export async function saveChatMedia(
  uri: string,
  mediaType: SavableMediaType
): Promise<"saved" | "shared"> {
  const localUri = await resolveLocalFile(uri, mediaType);
  const ext = guessExtension(localUri, mediaType);
  const mimeType = mimeForExtension(ext, mediaType);

  const permission = await MediaLibrary.requestPermissionsAsync();
  if (permission.granted) {
    await MediaLibrary.saveToLibraryAsync(localUri);
    return "saved";
  }

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    throw new Error("Storage permission denied and sharing is unavailable.");
  }

  await Sharing.shareAsync(localUri, {
    mimeType,
    dialogTitle: "Save media",
    UTI: mediaType === "image" ? "public.jpeg" : "public.mpeg-4",
  });
  return "shared";
}
