import { useState, useEffect } from "react";
import { View, Alert, AppState, Pressable } from "react-native";
import { router } from "expo-router";
import {
  colors,
  Copy,
  Label,
  Row,
  Panel,
  Action,
  ink,
  paper,
  lime,
} from "../ui";
import { InputError, inr } from "../finance/ledger";
import { Choices } from "../finance/components";
import { useFinance } from "../finance/context";
import { Want, questions, answers, clock, Decision } from "./model";
export const stamp = (time: number) =>
  new Date(time).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
export function useNow() {
  const [now, set] = useState(Date.now);
  useEffect(() => {
    const tick = () => set(Date.now());
    const timer = setInterval(tick, 10000);
    const sub = AppState.addEventListener("change", tick);
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, []);
  return now;
}
export function useWrite() {
  const { refresh } = useFinance();
  return (work: () => void) => {
    try {
      work();
      refresh();
      return true;
    } catch (e) {
      Alert.alert(
        "Could not save",
        e instanceof InputError ? e.message : "Check storage and try again.",
      );
      return false;
    }
  };
}
export function Rating({
  value,
  change,
  label,
}: {
  value: number | null;
  change: (v: number | null) => void;
  label: string;
}) {
  return (
    <Choices
      label={label + " · OPTIONAL · 1 LOW / 5 HIGH"}
      items={["1", "2", "3", "4", "5", "Skip"]}
      value={value ? String(value) : "Skip"}
      change={(v) => change(Number(v) || null)}
    />
  );
}
export function Five({
  values,
  change,
}: {
  values: string[];
  change: (a: string[]) => void;
}) {
  return (
    <Panel>
      <Label>FIVE-QUESTION PAUSE</Label>
      {questions.map((q, i) => (
        <Choices
          key={q}
          label={i + 1 + ". " + q}
          items={answers}
          value={values[i]}
          change={(v) =>
            change(questions.map((_, j) => (j === i ? v : values[j] || "")))
          }
        />
      ))}
    </Panel>
  );
}
export function Progress({
  item,
  now,
  done = [],
}: {
  item: Want;
  now: number;
  done?: number[];
}) {
  const t = clock(item.start!, now);
  return (
    <Panel backgroundColor={ink}>
      <Label color={lime}>21-DAY PAUSE / ROUND {item.round}</Label>
      <Copy color={paper} bold>
        {item.name}
      </Copy>
      <Row>
        <Copy color={paper} display size={32}>
          DAY {String(t.day).padStart(2, "0")} / 21
        </Copy>
        <Copy color={lime} bold>
          {t.percent}%
        </Copy>
      </Row>
      {[0, 7, 14].map((offset) => (
        <View key={offset} style={{ flexDirection: "row", gap: 5 }}>
          {Array.from({ length: 7 }, (_, i) => {
            const n = i + offset + 1,
              filled = n < t.day || t.ready,
              marked = done.includes(n);
            return (
              <View
                key={n}
                style={{
                  flex: 1,
                  minHeight: 32,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: filled ? lime : ink,
                  borderWidth: n === t.day ? 2 : 1,
                  borderColor: n === t.day ? lime : colors.divider,
                }}
              >
                <Copy color={filled ? ink : paper} size={12}>
                  {marked ? "✓" : n}
                </Copy>
              </View>
            );
          })}
        </View>
      ))}
      <Copy color={paper}>
        {t.ready ? "Ready for your decision" : t.remaining + " days remaining"}
      </Copy>
      <Copy size={13} color={paper}>
        Started {stamp(item.start!)}
        {"\n"}Completion {stamp(t.end)}
      </Copy>
    </Panel>
  );
}
export function openWant(id?: number) {
  router.push({ pathname: "/want", params: id ? { id } : {} });
}
export function Spotlight({ item }: { item?: Want }) {
  const now = useNow();
  return item ? (
    <>
      <Progress item={item} now={now} />
      <Action
        title="Check in"
        icon="pause-circle"
        onPress={() => openWant(item.id)}
      />
    </>
  ) : (
    <Panel backgroundColor={lime}>
      <Label>21-DAY PAUSE</Label>
      <Copy display size={27}>
        NO ACTIVE CHALLENGE
      </Copy>
    </Panel>
  );
}
export function Decisions() {
  const { db } = useFinance();
  const rows = db.getAllSync<Decision & { name: string }>(
    "SELECT d.*,w.name FROM decisions d JOIN wants w ON w.id=d.want ORDER BY d.id DESC LIMIT 3",
  );
  return rows.length ? (
    <>
      <Label>RECENT DECISIONS</Label>
      {rows.map((d) => (
        <Pressable
          accessibilityRole="button"
          key={d.want + "-" + d.round}
          onPress={() => openWant(d.want)}
        >
          <Panel>
            <Label>
              {d.choice} / {stamp(d.at)}
            </Label>
            <Copy bold>{d.name} ›</Copy>
          </Panel>
        </Pressable>
      ))}
    </>
  ) : null;
}
export function Item({ item, now }: { item: Want; now: number }) {
  const t = item.status === "Active" ? clock(item.start!, now) : null;
  return (
    <Pressable accessibilityRole="button" onPress={() => openWant(item.id)}>
      <Panel>
        <Row>
          <Copy bold>{item.name}</Copy>
          <Copy display size={23}>
            {inr(item.price)} ›
          </Copy>
        </Row>
        <Copy size={13}>{item.motivation}</Copy>
        <Label>
          {t
            ? (t.ready
                ? "READY TO DECIDE"
                : "DAY " +
                  t.day +
                  " / 21   ·   " +
                  t.remaining +
                  " DAYS LEFT") +
              "   /   " +
              t.percent +
              "%"
            : item.status}
        </Label>
        {t && (
          <View style={{ height: 7, backgroundColor: colors.trackLight }}>
            <View
              style={{
                width: `${t.percent}%`,
                height: 7,
                backgroundColor: ink,
              }}
            />
          </View>
        )}
      </Panel>
    </Pressable>
  );
}
