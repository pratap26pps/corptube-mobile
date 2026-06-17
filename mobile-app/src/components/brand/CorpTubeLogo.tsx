import { Image } from "expo-image";
import { useColorScheme } from "react-native";

const logo = require("../../../assets/corptube-logo.png");

interface CorpTubeLogoProps {
  height?: number;
}

export function CorpTubeLogo({ height = 28 }: CorpTubeLogoProps) {
  const scheme = useColorScheme() ?? "light";

  return (
    <Image
      source={logo}
      style={{
        height,
        width: height * 3.2,
        tintColor: scheme === "dark" ? "#FFFFFF" : "#0A66C2",
      }}
      contentFit="contain"
      accessibilityLabel="CorpTube"
    />
  );
}
