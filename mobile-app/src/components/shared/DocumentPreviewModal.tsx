import { Modal, View, Text, Pressable, Image, useWindowDimensions } from "react-native";
import { WebView } from "react-native-webview";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Linking from "expo-linking";

function isPdf(url: string) {
  return /\.pdf($|\?|#)/i.test(url) || /\/raw\/upload\//i.test(url);
}

function isImage(url: string) {
  return (
    /\.(png|jpe?g|webp|gif|bmp)($|\?|#)/i.test(url) ||
    url.startsWith("file://") && /\.(png|jpe?g|webp|gif)/i.test(url)
  );
}

/** Cloudinary raw PDFs need image/upload path for inline WebView preview. */
function previewUrl(url: string) {
  if (url.includes("res.cloudinary.com") && url.includes("/raw/upload/")) {
    return url.replace("/raw/upload/", "/image/upload/");
  }
  return url;
}

function cloudinaryPdfPage(url: string) {
  const base = previewUrl(url);
  if (!base.includes("res.cloudinary.com")) return null;
  if (base.includes("/upload/pg_")) return base;
  return base.replace("/upload/", "/upload/pg_1,f_jpg/");
}

interface DocumentPreviewModalProps {
  visible: boolean;
  url?: string | null;
  title?: string;
  onClose: () => void;
}

export function DocumentPreviewModal({
  visible,
  url,
  title = "Document",
  onClose,
}: DocumentPreviewModalProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  if (!url) return null;

  const src = previewUrl(url);
  const showImage = isImage(src) && !isPdf(src);
  const pdfPage = isPdf(src) ? cloudinaryPdfPage(url) : null;
  const usePagePreview = Boolean(pdfPage) && !url.startsWith("file://") && !url.startsWith("content://");

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View
        className="flex-1 bg-slate-950"
        style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
      >
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-800">
          <Text className="text-white font-semibold flex-1 mr-3" numberOfLines={1}>
            {title}
          </Text>
          <Pressable onPress={() => Linking.openURL(src)} className="mr-3 p-2">
            <Ionicons name="open-outline" size={22} color="#93C5FD" />
          </Pressable>
          <Pressable onPress={onClose} className="p-2">
            <Ionicons name="close" size={24} color="#fff" />
          </Pressable>
        </View>

        {showImage ? (
          <View className="flex-1 items-center justify-center p-4">
            <Image
              source={{ uri: src }}
              style={{ width: width - 32, height: height * 0.7 }}
              resizeMode="contain"
            />
          </View>
        ) : usePagePreview ? (
          <View className="flex-1 bg-white">
            <Text className="text-xs text-slate-500 px-4 py-2 border-b border-slate-200">
              Page 1 preview — tap Open for full PDF
            </Text>
            <Image
              source={{ uri: pdfPage! }}
              style={{ flex: 1, width: width, height: height * 0.75 }}
              resizeMode="contain"
            />
          </View>
        ) : (
          <WebView
            source={{ uri: isPdf(src) ? `${src}#view=FitH` : src }}
            style={{ flex: 1, backgroundColor: "#fff" }}
            originWhitelist={["*"]}
            startInLoadingState
            allowsInlineMediaPlayback
          />
        )}
      </View>
    </Modal>
  );
}
