import { useState } from "react";
import { Page, Panel, Title, Action, Label, Empty, Copy } from "../ui";
import {
  Back,
  Month,
  Field,
  Choices,
  Transactions,
} from "../finance/components";
import { useFinance, useReport } from "../finance/context";
import { clear, filter, classes, options, valid } from "../finance/ledger";
export default function History() {
  const { db, month } = useFinance();
  const { rows } = useReport(month);
  const [f, set] = useState(clear);
  const [open, show] = useState(false);
  const [cap, more] = useState(30);
  const change = (key: keyof typeof clear) => (value: string) => {
    more(30);
    set((prev) => ({ ...prev, [key]: value }));
  };
  const invalid =
    (f.from && !valid(f.from)) ||
    (f.to && !valid(f.to)) ||
    (f.from && f.to && f.from > f.to);
  const results = filter(rows, f);
  return (
    <Page full>
      <Back />
      <Title>HISTORY.</Title>
      <Month />
      <Field
        label="Search this month"
        hint="Name, source, notes or motivation"
        value={f.query}
        change={change("query")}
      />
      <Action
        plain
        icon="filter"
        title={open ? "Hide filters" : "Show filters"}
        onPress={() => show(!open)}
      />
      {open && (
        <Panel>
          <Field
            label="FROM · YYYY-MM-DD"
            value={f.from}
            change={change("from")}
          />
          <Field label="TO · YYYY-MM-DD" value={f.to} change={change("to")} />
          {(["kind", "classification", "category"] as const).map((key) => (
            <Choices
              key={key}
              label={key.toUpperCase() + " · TAP AGAIN TO CLEAR"}
              items={
                key === "kind"
                  ? ["income", "expense"]
                  : key === "category"
                    ? options(db, "categories")
                    : classes
              }
              value={f[key]}
              change={(v) => change(key)(f[key] === v ? "" : v)}
            />
          ))}
        </Panel>
      )}
      {Object.values(f).some(Boolean) && (
        <Action
          title="Clear search and filters"
          icon="x"
          plain
          onPress={() => set(clear)}
        />
      )}
      {invalid ? (
        <Copy>Enter valid dates with the earlier date first.</Copy>
      ) : results.length ? (
        <>
          <Label>{results.length} TRANSACTIONS</Label>
          <Transactions rows={results.slice(0, cap)} />
          {results.length > cap && (
            <Action title="Show more" onPress={() => more(cap + 30)} />
          )}
        </>
      ) : (
        <Empty
          title="No matching transactions"
          detail="Try another month or clear your filters."
        />
      )}
    </Page>
  );
}
