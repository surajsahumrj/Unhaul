import { useState } from "react";
import { router } from "expo-router";
import { Alert } from "react-native";
import { Action, Label, Copy, Panel } from "../ui";
import { Field, Choices } from "../finance/components";
import { decimal, inr, Entry, methods } from "../finance/ledger";
import { useFinance } from "../finance/context";
import { Want, record } from "./model";
import { useWrite } from "./shared";
export function Purchase({ item }: { item: Want }) {
  const { db, today } = useFinance(),
    write = useWrite();
  const [amount, set] = useState(decimal(item.price)),
    [date, when] = useState(today),
    [method, pay] = useState(""),
    [query, search] = useState(""),
    [mode, choose] = useState("");
  if (item.expense)
    return (
      <Action
        icon="credit-card"
        title="View linked expense"
        onPress={() =>
          router.push({ pathname: "/entry", params: { id: item.expense! } })
        }
      />
    );
  const list =
    mode === "Link existing"
      ? db.getAllSync<Entry>(
          "SELECT * FROM entries WHERE kind='expense' AND NOT EXISTS(SELECT 1 FROM wants WHERE expense=entries.id) AND instr(lower(name),lower(?))>0 ORDER BY date DESC,id DESC",
          query.trim(),
        )
      : [];
  return (
    <Panel>
      <Label>AFTER YOU BUY</Label>
      <Copy>
        Your decision hasn’t changed spending. If already recorded, link the
        existing expense.
      </Copy>
      <Choices
        label="PURCHASE RECORD"
        items={["Link existing", "Record new"]}
        value={mode}
        change={choose}
      />
      {mode === "Link existing" && (
        <>
          <Field label="SEARCH BY EXPENSE NAME" value={query} change={search} />
          {!list.length && <Copy>No matching unlinked expenses.</Copy>}
          {list.map((e) => (
            <Action
              key={e.id}
              plain
              title={e.name + " · " + inr(e.amount) + " · " + e.date}
              onPress={() =>
                Alert.alert(
                  "Link this expense?",
                  e.name + " · " + inr(e.amount),
                  [
                    { text: "Cancel" },
                    {
                      text: "Link",
                      onPress: () => write(() => record(db, item.id, e.id)),
                    },
                  ],
                )
              }
            />
          ))}
        </>
      )}
      {mode === "Record new" && (
        <>
          <Field label="AMOUNT PAID (₹)" money value={amount} change={set} />
          <Field label="DATE · YYYY-MM-DD" value={date} change={when} />
          <Choices
            label="PAYMENT METHOD"
            items={methods}
            value={method}
            change={pay}
          />
          <Action
            title="Save linked expense"
            icon="check"
            onPress={() =>
              write(() => record(db, item.id, { amount, date, method }))
            }
          />
        </>
      )}
    </Panel>
  );
}
