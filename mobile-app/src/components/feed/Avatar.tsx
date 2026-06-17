import { View, Text } from "react-native";
import { Image } from "expo-image";

const DEFAULT_AVATAR =
  "https://i.pravatar.cc/150?u=corptube-default";

interface AvatarProps {
  uri?: string;
  name?: string;
  size?: number;
}

export function Avatar({ uri, name, size = 40 }: AvatarProps) {
  const initials = name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <View
      style={{ width: size, height: size }}
      className="rounded-full overflow-hidden bg-brand-100 items-center justify-center"
    >
      <Image
        source={{ uri: uri || DEFAULT_AVATAR }}
        style={{ width: size, height: size }}
        contentFit="cover"
        transition={200}
      />
      {!uri && initials ? (
        <View className="absolute inset-0 items-center justify-center bg-brand-500">
          <Text className="text-white font-semibold" style={{ fontSize: size * 0.35 }}>
            {initials}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
