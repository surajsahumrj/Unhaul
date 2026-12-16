import { useState } from "react";
import { Action, Panel, Label, Copy, ink, lime } from "../ui";
import { colors } from "../theme";
import { Field, Choices } from "../finance/components";
import { inr } from "../finance/ledger";
import { useFinance, useReport } from "../finance/context";
import { Progress, Five, useWrite } from "./shared";
import {
  clock,
  dayMs,
  milestones,
  reflect,
  Want,
  Reflection,
  questions,
} from "./model";
export function Review({ row }: { row: Reflection }) {
  const response = JSON.parse(row.response);
  return (
    <Panel>
      <Label>
        ROUND {row.round} /{" "}
        {Array.isArray(response) ? row.step.toUpperCase() : "DAY " + row.step}
      </Label>
      {Array.isArray(response) ? (
        questions.map((q, i) => (
          <Copy key={q}>
            {q} · {response[i]}
          </Copy>
        ))
      ) : (
        <Copy>{response}</Copy>
      )}
    </Panel>
  );
}
export function Journey({
  item,
  now,
  preview,
  simulate,
  rows,
}: {
  item: Want;
  now: number;
  preview: string;
  simulate: (v: string) => void;
  rows: Reflection[];
}) {
  const { db, today } = useFinance(),
    write = useWrite();
  const { remaining } = useReport(today.slice(0, 7));
  const [step, pick] = useState(""),
    [note, set] = useState(""),
    [values, answer] = useState<string[]>([]);
  const t = clock(item.start!, now);
  const current = rows.filter((r) => r.round === item.round);
  const done = current.map((r) => Number(r.step)).filter(Boolean);
  function open(key: string) {
    const r = current.find((x) => x.step === key);
    pick(step === key ? "" : key);
    if (Number(key)) set(r ? JSON.parse(r.response) : "");
    else answer(r ? JSON.parse(r.response) : []);
  }
  function submit() {
    if (
      write(() =>
        reflect(db, item, step, Number(step) ? note : values, Date.now(), now),
      )
    )
      pick("");
  }
  return (
    <>
      <Progress item={item} now={now} done={done} />
      {__DEV__ && (
        <Panel>
          <Choices
            label="DEV CLOCK · PREVIEW THIS ITEM"
            items={["Live", "1", "3", "7", "10", "14", "18", "21", "Finish"]}
            value={preview}
            change={simulate}
          />
          <Copy size={13}>
            Preview resets on exit. Finish simulates 21 full days. Saved
            reflections and decisions persist. Use test products.
          </Copy>
        </Panel>
      )}
      <Label color={ink}>CHECK-INS / {done.length} OF 7 REFLECTED</Label>
      {milestones.map(([day, prompt]) => {
        const key = String(day);
        return day > t.day ? (
          <Copy key={day} size={13} color={colors.muted}>
            Day {day} opens later · {prompt}
          </Copy>
        ) : (
          <Panel
            key={day}
            backgroundColor={done.includes(day) ? lime : undefined}
          >
            <Label>
              DAY {day} {done.includes(day) ? "· REFLECTED" : ""}
            </Label>
            <Copy>{prompt}</Copy>
            {day === 1 && (
              <Copy bold>
                {item.name} · {item.motivation}
              </Copy>
            )}
            {day === 14 && (
              <Copy bold>
                {inr(item.price)} /{" "}
                {remaining === null
                  ? "No budget set"
                  : inr(remaining) + " left this month"}
              </Copy>
            )}
            <Action
              plain
              title={
                step === key
                  ? "Close"
                  : done.includes(day)
                    ? "Review note"
                    : "Reflect"
              }
              onPress={() => open(key)}
            />
            {step === key && (
              <>
                <Field
                  label="YOUR REFLECTION"
                  max={500}
                  value={note}
                  change={set}
                />
                <Action title="Save note" onPress={submit} />
              </>
            )}
          </Panel>
        );
      })}
      <Label color={ink}>FIVE-QUESTION PAUSE</Label>
      {["Initial", "Final"].map((key) => (
        <Panel key={key}>
          <Action
            plain
            title={
              key +
              " reflection" +
              (current.some((r) => r.step === key) ? " · saved" : "")
            }
            onPress={() => open(key)}
          />
          {step === key && (
            <>
              <Five values={values} change={answer} />
              <Action title="Save answers" onPress={submit} />
            </>
          )}
        </Panel>
      ))}
    </>
  );
}
export function previewTime(item: Want, preview: string, now: number) {
  if (__DEV__ && item.start !== null && preview !== "Live")
    return (
      item.start + (preview === "Finish" ? 21 : Number(preview) - 1) * dayMs
    );
  return now;
}
