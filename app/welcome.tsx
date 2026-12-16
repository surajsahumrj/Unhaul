import { Artwork } from "../Artwork";
import { useState, useEffect } from "react";
import { View, BackHandler, Pressable } from "react-native";
import {
  Page,
  Action,
  Copy,
  Title,
  Label,
  Mark,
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
            ? "CYCLE BREAKER"
            : i === 4
              ? "UNHAUL.   /   PROFILE"
              : "UNHAUL.     0" + i + " / 03"}
        </Label>
        {i < 4 && (
          <Pressable
            accessibilityRole="button"
            onPress={() => go(4)}
            style={{ paddingVertical: 16 }}
          >
            <Label color={color}>SKIP INTRO →</Label>
          </Pressable>
        )}
      </Row>
      <View style={{ flex: 1, justifyContent: "center", gap: 18 }}>
        {i < 4 && (
          <View
            style={{
              backgroundColor: dark ? ink : paper,
              alignSelf: "flex-start",
              padding: 8,
              transform: [{ rotate: "-12deg" }],
            }}
          >
            {dark ? (
              <Mark size={i ? 130 : 210} />
            ) : (
              <Artwork reuse={i === 3} />
            )}
          </View>
        )}
        <Title dark={dark}>{slides[i][0]}</Title>
        <Copy color={color} size={18}>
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
                backgroundColor: n <= i ? (dark ? lime : ink) : "#938D83",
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
        <Label color={color}>NO ACCOUNT REQUIRED</Label>
      )}
    </Page>
  );
}

