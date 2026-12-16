import { useState } from "react";
import { Alert } from "react-native";
import { Action, Label, Copy, Panel } from "../ui";
import { useFinance } from "../finance/context";
import { Want, Choice, choices, clock, decide } from "./model";
import { Rating, useWrite } from "./shared";
const explanations = {
  "UNHAUL IT": "I no longer need this product. I won’t buy it.",
  "EXTEND PAUSE":
    "I’m still unsure. Start another 21 days now and keep my earlier reflections.",
  "REUSE INSTEAD": "I found an alternative and won’t buy this product.",
  "BUY INTENTIONALLY":
    "I’ve considered it and still want to buy. I can record an expense separately after paying.",
};
export function Decide({
  item,
  now,
  finished,
}: {
  item: Want;
  now: number;
  finished: () => void;
}) {
  const { db } = useFinance(),
    write = useWrite();
  const [urge, rate] = useState<number | null>(null);
  const exempt = item.status === "Exempt";
  const early = !exempt && !clock(item.start!, now).ready;
  function choose(choice: Choice) {
    const override = early && choice === "BUY INTENTIONALLY";
    Alert.alert(
      override ? "End this pause early?" : choice,
      (override
        ? "If circumstances have changed, skip the remaining wait. This closes the challenge without adding avoided spending. "
        : "") + explanations[choice],
      [
        { text: "Cancel", style: "cancel" },
        {
          text: override ? "Override pause" : "Confirm",
          onPress: () => {
            if (
              write(() =>
                decide(db, item, choice, urge, override, Date.now(), now),
              )
            )
              finished();
          },
        },
      ],
    );
  }
  return (
    <Panel>
      <Label>
        {exempt
          ? "EXEMPT · NO WAIT"
          : early
            ? "CHANGED YOUR MIND?"
            : "THE CHOICE IS YOURS."}
      </Label>
      <Copy>
        {early
          ? "Let go or reuse now. If circumstances change you may override the wait. Extension opens after 21 full days."
          : "An intentional purchase is a valid choice."}
      </Copy>
      <Rating label="URGE NOW" value={urge} change={rate} />
      {choices
        .filter((c) =>
          exempt ? c === "BUY INTENTIONALLY" : !early || c !== "EXTEND PAUSE",
        )
        .map((c) => (
          <Action
            key={c}
            title={early && c === "BUY INTENTIONALLY" ? "Override · " + c : c}
            plain={c !== "UNHAUL IT"}
            onPress={() => choose(c)}
          />
        ))}
    </Panel>
  );
}
