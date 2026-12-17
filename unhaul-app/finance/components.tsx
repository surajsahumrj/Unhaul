import { Pressable, View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import Feather from "@expo/vector-icons/Feather";
import {
  Copy,
  Label,
  Panel,
  Row,
  Empty,
  Bar,
  BackLink,
  Input,
  ink,
  lime,
  paper,
} from "../ui";
import { colors, fluid, radius, type } from "../theme";
import { Entry, inr, report, shift } from "./ledger";
import { useFinance } from "./context";
export function Field({
  label,
  value,
  change,
  money = false,
  max = 80,
  hint = "",
  error,
}: {
  label: string;
  value: string;
  change: (v: string) => void;
  money?: boolean;
  max?: number;
  hint?: string;
  error?: string;
}) {
  return (
    <Input
      label={label}
      value={value}
      change={change}
      keyboardType={money ? "decimal-pad" : "default"}
      max={max}
      hint={hint}
      multiline={max === 500}
      error={error}
    />
  );
}
export function Choices({
  label,
  items,
  value,
  change,
}: {
  label: string;
  items: string[];
  value: string;
  change: (v: string) => void;
}) {
  return (
    <View style={{ gap: 8 }} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Label color={ink}>{label}</Label>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {items.map((item) => {
          const selected = item === value;
          return (
            <Pressable
              key={item}
              accessibilityRole="radio"
              accessibilityLabel={item}
              accessibilityState={{ selected, checked: selected }}
              onPress={() => change(item)}
              style={({ pressed }) => ({
                borderWidth: 1.5,
                borderColor: ink,
                borderRadius: radius.pill,
                paddingHorizontal: 14,
                minHeight: 44,
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                backgroundColor: selected ? ink : pressed ? lime : "transparent",
                maxWidth: "100%",
              })}
            >
              {selected && (
                <Feather accessible={false} name="check" size={15} color={lime} />
              )}
              <Copy size={14} bold={selected} color={selected ? paper : ink}>
                {item}
              </Copy>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
export function Month() {
  const { month, select, today } = useFinance();
  const current = month === today.slice(0, 7);
  const go = (d: number) =>
    select(shift(month, d) !== today.slice(0, 7) ? shift(month, d) : "");
  const arrow = (d: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={d < 0 ? "Previous month" : "Next month"}
      onPress={() => go(d)}
      style={({ pressed }) => ({
        width: 48,
        height: 48,
        borderRadius: radius.sm,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: pressed ? lime : colors.white,
      })}
    >
      {({ pressed }) => (
        <Feather
          accessible={false}
          name={d < 0 ? "chevron-left" : "chevron-right"}
          size={22}
          color={ink}
        />
      )}
    </Pressable>
  );
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      {arrow(-1)}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          current ? "Current month" : "Go back to the current month"
        }
        disabled={current}
        onPress={() => select("")}
        style={{ flex: 1, minHeight: 48, justifyContent: "center", alignItems: "center" }}
      >
        <Copy bold size={16} align="center">
          {new Date(month + "-01T12:00:00").toLocaleDateString("en-IN", {
            month: "short",
            year: "numeric",
          })}
        </Copy>
        {!current && <Label>This month</Label>}
      </Pressable>
      {arrow(1)}
    </View>
  );
}
type Report = ReturnType<typeof report>;
export function Summary({ data, compact = false }: { data: Report; compact?: boolean }) {
  const { spent, income, limit, remaining } = data;
  const { width } = useWindowDimensions();
  const figure = inr(spent);
  const big = fluid(width, type.figure.small, type.figure.large, 0.1);
  return (
    <>
      <Copy display size={figure.length > 10 ? type.figure.small : big} color={paper}>
        {figure}
      </Copy>
      <Bar
        dark
        ratio={limit ? spent / limit : 0}
        color={remaining !== null && remaining < 0 ? colors.white : lime}
      />
      {remaining === null ? (
        <Copy color={colors.mutedOnDark}>No monthly budget set</Copy>
      ) : (
        <>
          <Copy color={colors.mutedOnDark}>
            {((spent / limit) * 100).toLocaleString("en-IN", {
              maximumFractionDigits: 1,
            })}
            % of {inr(limit)} budget used
          </Copy>
          <View style={remaining < 0 ? {backgroundColor: colors.white, padding: 10, borderRadius: 8} : undefined}>
          <Copy color={remaining < 0 ? colors.danger : lime} bold>
            {inr(Math.abs(remaining))}{" "}
            {remaining < 0 ? "over budget" : "left this month"}
          </Copy></View>
        </>
      )}
{!compact && (      <View
        style={{
          borderTopWidth: 1,
          borderColor: colors.trackOnDark,
          paddingTop: 10,
        }}
      >
        <Row>
          <Label color={colors.mutedOnDark}>Monthly income</Label>
          <Copy color={paper} bold>
            {inr(income)}
          </Copy>
        </Row>
      </View>)}
    </>
  );
}
export function Breakdown({ data }: { data: Report }) {
  if (!data.spent)
    return (
      <Empty
        title="No expenses this month"
        detail="Add an expense to see categories and purchase motivations."
      />
    );
  const count = [...data.triggers.values()].reduce((a, b) => a + b, 0);
  return (
    <>
      {[data.types, data.groups, data.triggers].map((map, i) => (
        <Panel key={i}>
          <Label color={ink}>
            {
              [
                "SPENDING BY CHOICE",
                "BY CATEGORY",
                "PURCHASE MOTIVATIONS · COUNT",
              ][i]
            }
          </Label>
          {[...map]
            .sort((a, b) => b[1] - a[1])
            .map(([name, n]) => (
              <View key={name} style={{ gap: 5 }}>
                <Row>
                  <Copy size={14}>{name}</Copy>
                  <Copy bold>{i === 2 ? n : inr(n)}</Copy>
                </Row>
                <Bar ratio={n / (i === 2 ? count : data.spent)} />
              </View>
            ))}
        </Panel>
      ))}
    </>
  );
}
export function Transactions({ rows }: { rows: Entry[] }) {
  return (
    <View style={{ borderTopWidth: 1, borderColor: colors.hairline }}>
      {rows.map((r) => {
        const income = r.kind === "income";
        const amount = (income ? "+" : "−") + inr(r.amount);
        return (
          <Pressable
            key={r.id}
            accessibilityRole="button"
            accessibilityLabel={`${r.name}, ${income ? "income" : "expense"} ${inr(r.amount)}, ${r.date}`}
            accessibilityHint="Opens the transaction"
            onPress={() =>
              router.push({ pathname: "/entry", params: { id: r.id } })
            }
            style={({ pressed }) => ({
              paddingVertical: 12,
              paddingHorizontal: 4,
              minHeight: 56,
              borderBottomWidth: 1,
              borderColor: colors.hairline,
              backgroundColor: pressed ? lime : "transparent",
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
            })}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: income ? lime : ink,
              }}
            >
              <Feather
                accessible={false}
                name={income ? "arrow-down-left" : "arrow-up-right"}
                size={18}
                color={income ? ink : lime}
              />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Copy bold>{r.name}</Copy>
              <Copy size={13} color={colors.muted}>
                {r.date} · {r.category || "Income"}
                {r.classification ? " · " + r.classification : ""}
              </Copy>
            </View>
            <Copy bold color={income ? colors.success : ink}>
              {amount}
            </Copy>
          </Pressable>
        );
      })}
    </View>
  );
}
export function Recent({ rows }: { rows: Entry[] }) {
  return (
    <>
      <Label color={ink}>RECENT ACTIVITY</Label>
      {rows.length ? (
        <Transactions rows={rows.slice(0, 4)} />
      ) : (
        <Empty
          title="No transactions yet"
          detail="Income and expenses for this month will appear here."
        />
      )}
    </>
  );
}
export function Back() {
  return (
    <BackLink
      onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
    />
  );
}
