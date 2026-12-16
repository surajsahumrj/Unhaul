import { Artwork } from "../Artwork";
import { useState, useEffect } from "react";
import { View, BackHandler, Pressable, useWindowDimensions } from "react-native";
import { colors } from "../theme";
import {
  Page,
  Action,
  Copy,
  Title,
  Label,
  Mark,
  Logo,
  Statement,
  Row,
  NameField,
  lime,
  paper,
  ink,
} from "../ui";
import { usePrefs } from "../preferences";
const slides = [
  ["UNHAUL.", "Pause. Question. Choose."],
  [
    "DON’T BUY\nTHE HYPE.",
    "A flash sale. A haul video. A sudden urge. Take a breath and ask what made you want it.",
  ],
  [
    "YOUR CART\nCAN WAIT.",
    "Give a non-essential want 21 days. Check what you already own, then decide. Urgent purchases can go ahead.",
  ],
  [
    "BUY LESS.\nMEAN IT.",
    "Track what you spend. Choose what earns a place in your life. Rewear, repair and reuse the rest.",
  ],
  [
    "HELLO,\nYOU.",
    "Personalise your greeting. Your name stays on this device.",
  ],
];
export default function Welcome() {
  const [i, go] = useState(0);
  const { width } = useWindowDimensions();
  const [name, change] = useState("");
  const { prefs, save, busy } = usePrefs();
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!i) return false;
      go(i - 1);
      return true;
    });
    return () => sub.remove();
  }, [i]);
  const dark = i === 0 || i === 2;
  const color = dark ? paper : ink;
  const finish = (value: string) =>
    save({ ...prefs, complete: true, name: value.trim() });
  return (
    <Page key={i} dark={dark} full>
      <Row>
        <Label color={color}>
          {i === 0
            ? "TRACK. PAUSE. RETHINK."
            : i === 4
              ? "ALMOST THERE"
              : "0" + i + " / 03"}
        </Label>
        {i < 4 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Skip intro"
            onPress={() => go(4)}
            hitSlop={8}
            style={{ minHeight: 48, justifyContent: "center" }}
          >
            <Label color={color}>SKIP INTRO →</Label>
          </Pressable>
        )}
      </Row>
      <View style={{ flex: 1, justifyContent: "center", gap: 18 }}>
        {i === 0 ? (
          <Mark size={Math.min(200, width * 0.5)} />
        ) : i === 4 ? (
          <Logo width={Math.min(220, width * 0.6)} />
        ) : dark ? (
          <Mark size={120} />
        ) : (
          <View style={{ alignSelf: "flex-start", transform: [{ rotate: "-8deg" }] }}>
            <Artwork reuse={i === 3} />
          </View>
        )}
        {i === 0 ? (
          <Statement color={paper}>{slides[i][0]}</Statement>
        ) : (
          <Title dark={dark}>{slides[i][0]}</Title>
        )}
        <Copy color={dark ? colors.mutedOnDark : ink} size={17}>
          {slides[i][1]}
        </Copy>
        {i === 4 && <NameField value={name} change={change} />}
      </View>
      {i > 0 && i < 4 && (
        <Row>
          {[1, 2, 3].map((n) => (
            <View
              key={n}
              style={{
                flex: 1,
                height: 5,
                borderRadius: 3,
                backgroundColor:
                  n <= i ? (dark ? lime : ink) : dark ? colors.trackOnDark : colors.track,
              }}
            />
          ))}
        </Row>
      )}
      <Action
        title={
          i === 4
            ? busy
              ? "Saving…"
              : "Open UNHAUL"
            : i
              ? "Continue"
              : "Get started"
        }
        onPress={() => (i === 4 ? finish(name) : go(i + 1))}
      />
      {i === 4 ? (
        <Action
          plain
          title="Continue without a name"
          onPress={() => finish("")}
        />
      ) : (
        <Label color={dark ? colors.mutedOnDark : colors.muted}>
          NO ACCOUNT REQUIRED · WORKS OFFLINE
        </Label>
      )}
    </Page>
  );
}
