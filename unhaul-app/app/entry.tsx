import { useState, useRef } from "react";
import { Alert, Platform, ToastAndroid } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Page, Title, Panel, Action, Copy, Label, Row, lime } from "../ui";
import { colors } from "../theme";
import { Back, Field, Choices } from "../finance/components";
import { useFinance, useReport } from "../finance/context";
import {
  Entry,
  Draft,
  InputError,
  budget,
  save,
  remove,
  decimal,
  inr,
  classes,
  methods,
  options,
  valid,
} from "../finance/ledger";
export default function Editor() {
  const params = useLocalSearchParams<{
    id?: string;
    kind?: string;
    month?: string;
  }>();
  const { db, refresh, today, select } = useFinance();
  const row = params.id
    ? db.getFirstSync<Entry>(
        "SELECT * FROM entries WHERE id=?",
        Number(params.id),
      )
    : null;
  const month =
    params.month && valid(params.month + "-01")
      ? params.month
      : today.slice(0, 7);
  const limit = useReport(month).limit;
  const isBudget = !params.id && params.kind === "budget";
  const [editing, edit] = useState(!params.id);
  const [custom, customize] = useState(false);
  const [draft, set] = useState<Draft>(() => ({
    kind: row?.kind ?? (params.kind === "income" ? "income" : "expense"),
    name: row?.name ?? "",
    amount: row ? decimal(row.amount) : isBudget && limit ? decimal(limit) : "",
    date: row?.date ?? (today.startsWith(month) ? today : month + "-01"),
    category: row?.category ?? "",
    method: row?.method ?? "",
    classification: row?.classification ?? "",
    motivation: row?.motivation ?? "",
    notes: row?.notes ?? "",
  }));
  const locked = useRef(false);
  const change = (key: keyof Draft) => (value: string) =>
    set((prev) => ({ ...prev, [key]: value }));
  const expense = draft.kind === "expense";
  function commit(deleting = false) {
    if (locked.current) return;
    locked.current = true;
    try {
      if (deleting && row) remove(db, row.id);
      else if (isBudget) budget(db, month, draft.amount);
      else {
        save(db, draft, row?.id);
        select(
          draft.date.startsWith(today.slice(0, 7))
            ? ""
            : draft.date.slice(0, 7),
        );
      }
      refresh();
      if (Platform.OS === "android")
        ToastAndroid.show(
          deleting ? "Deleted" : "Saved",
          ToastAndroid.SHORT,
        );
      if (router.canGoBack()) router.back();
      else router.replace("/spend");
    } catch (e) {
      locked.current = false;
      Alert.alert(
        "Could not update records",
        e instanceof InputError
          ? e.message
          : "Check free storage and try again.",
      );
    }
  }
  if (params.id && !row)
    return (
      <Page full>
        <Back />
        <Copy>Entry no longer available.</Copy>
      </Page>
    );
  if (row && !editing)
    return (
      <Page full>
        <Back />
        <Label>
          {row.kind.toUpperCase()} / {row.date}
        </Label>
        <Panel backgroundColor={lime}>
          <Copy bold size={20}>
            {row.name}
          </Copy>
          <Copy display size={32}>
            {row.kind === "income" ? "+" : "−"}
            {inr(row.amount)}
          </Copy>
        </Panel>
        {expense && (
          <Panel>
            {[
              ["Category", row.category],
              ["Paid by", row.method],
              ["Choice", row.classification],
              ["Motivation", row.motivation],
            ].map(([label, value]) => (
              <Row key={label}>
                <Copy color={colors.muted}>{label}</Copy>
                <Copy bold>{value}</Copy>
              </Row>
            ))}
          </Panel>
        )}
        {row.notes && <Copy>{row.notes}</Copy>}
        <Action
          title={"Edit " + row.kind}
          icon="edit"
          onPress={() => edit(true)}
        />
        <Action
          title="Delete transaction"
          tone="danger"
          icon="trash-2"
          onPress={() =>
            Alert.alert(
              "Delete transaction?",
              row.name +
                " · " +
                inr(row.amount) +
                " will be removed permanently, including any saved purchase reviews.",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Delete",
                  style: "destructive",
                  onPress: () => commit(true),
                },
              ],
            )
          }
        />
      </Page>
    );
  return (
    <Page full key="form">
      <Back />
      <Label>
        {isBudget
          ? "MONTHLY BUDGET / " + month
          : row
            ? "EDIT TRANSACTION"
            : "NEW TRANSACTION"}
      </Label>
      <Title>
        {isBudget ? "SET A LIMIT." : expense ? "EXPENSE." : "INCOME."}
      </Title>
      {!isBudget && (
        <Field
          label={expense ? "EXPENSE NAME" : "INCOME SOURCE"}
          value={draft.name}
          change={change("name")}
        />
      )}
      <Field
        money
        label="AMOUNT (₹)"
        hint="0.00"
        value={draft.amount}
        change={change("amount")}
      />
      {!isBudget && (
        <>
          <Field
            label="DATE · YYYY-MM-DD"
            value={draft.date}
            change={change("date")}
          />
          {expense && (
            <>
              <Choices
                label="CATEGORY"
                items={options(db, "categories")}
                value={custom ? "" : draft.category}
                change={(v) => {
                  customize(false);
                  change("category")(v);
                }}
              />
              {custom ? (
                <Field
                  label="NEW CATEGORY"
                  max={32}
                  value={draft.category}
                  change={change("category")}
                />
              ) : (
                <Action
                  title="New category"
                  icon="plus"
                  plain
                  onPress={() => {
                    customize(true);
                    change("category")("");
                  }}
                />
              )}
              <Choices
                label="PAYMENT METHOD"
                items={methods}
                value={draft.method}
                change={change("method")}
              />
              <Choices
                label="HOW WOULD YOU DESCRIBE IT?"
                items={classes}
                value={draft.classification}
                change={change("classification")}
              />
              <Choices
                label="WHAT PROMPTED THIS PURCHASE?"
                items={options(db, "motivations")}
                value={draft.motivation}
                change={change("motivation")}
              />
            </>
          )}
          <Field
            label="NOTES · OPTIONAL"
            max={500}
            value={draft.notes}
            change={change("notes")}
          />
        </>
      )}
      <Action
        title={"Save " + (isBudget ? "budget" : draft.kind)}
        icon="check"
        onPress={() => commit()}
      />
    </Page>
  );
}
