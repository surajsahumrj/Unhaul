import Svg, { Circle, Path } from "react-native-svg";
import { ink, lime } from "./ui";

export function Artwork({ reuse }: { reuse: boolean }) {
  return (
    <Svg width={182} height={135} viewBox="0 0 182 135">
      <Circle cx="90" cy="68" r="65" fill={lime} />
      {reuse ? (
        <>
          <Path
            d="M66 22 Q90 47 114 22 L161 47 144 78 125 67 V117 H55 V67 L36 78 19 47Z"
            fill={ink}
          />
          <Path
            d="M105 63 A20 20 0 1 0 109 84 M91 64 H106 V49"
            stroke={lime}
            strokeWidth={6}
          />
        </>
      ) : (
        <>
          <Path d="M12 31 H129 L171 68 129 105 H12Z" fill={ink} />
          <Circle cx="137" cy="68" r="8" fill={lime} />
          <Path
            d="M40 89 L83 47 M39 54 H41 M82 82 H84"
            stroke={lime}
            strokeLinecap="round"
            strokeWidth={13}
          />
        </>
      )}
    </Svg>
  );
}
