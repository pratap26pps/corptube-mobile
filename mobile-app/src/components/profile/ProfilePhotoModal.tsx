import { Modal, Pressable, View, Text, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const DEFAULT_AVATAR =
  "https://i.pravatar.cc/150?u=corptube-default";

interface ProfilePhotoModalProps {
  visible: boolean;
  uri?: string;
  name?: string;
  onClose: () => void;
}

export function ProfilePhotoModal({
  visible,
  uri,
  name,
  onClose,
}: ProfilePhotoModalProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const imageSize = Math.min(width - 48, 360);

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        className="flex-1 bg-black/90 items-center justify-center px-6"
        style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
      >
        <Pressable
          onPress={onClose}
          className="absolute z-10 rounded-full bg-black/40 p-2"
          style={{ top: insets.top + 12, right: 16 }}
          hitSlop={12}
          accessibilityLabel="Close profile photo"
        >
          <Ionicons name="close" size={28} color="#FFFFFF" />
        </Pressable>

        <View className="items-center">
          <View
            className="rounded-2xl overflow-hidden bg-slate-800"
            style={{ width: imageSize, height: imageSize }}
          >
            <Image
              source={{ uri: uri || DEFAULT_AVATAR }}
              style={{ width: imageSize, height: imageSize }}
              contentFit="cover"
              transition={200}
            />
          </View>
          {name ? (
            <Text className="mt-4 text-base font-medium text-white text-center">
              {name}
            </Text>
          ) : null}
        </View>
      </Pressable>
    </Modal>
  );
}
