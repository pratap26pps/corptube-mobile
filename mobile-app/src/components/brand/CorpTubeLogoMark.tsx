import { Image } from "expo-image";

const logo = require("../../../assets/corptube-logo-mark.png");

interface CorpTubeLogoMarkProps {
  size?: number;
}

export function CorpTubeLogoMark({ size = 56 }: CorpTubeLogoMarkProps) {
  return (
    <Image
      source={logo}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessibilityLabel="CorpTube"
    />
  );
}
