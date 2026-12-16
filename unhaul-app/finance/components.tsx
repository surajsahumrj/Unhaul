import { TextInput, Pressable, View } from "react-native";
import { router } from "expo-router";
import {
  colors,
  Copy,
  Label,
  Panel,
  Row,
  Empty,
  Action,
  ink,
  lime,
  paper,
} from "../ui";
import { Entry, inr, report, shift } from "./ledger";
import { useFinance } from "./context";
export function Field({
  label,
  value,
  change,
  money = false,
  max = 80,
  hint = "",
}: {
  label: string;
  value: string;
  change: (v: string) => void;
  money?: boolean;
  max?: number;
  hint?: string;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Label>{label}</Label>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={change}
        keyboardType={money ? "decimal-pad" : "default"}
        maxLength={max}
        placeholder={hint}
        placeholderTextColor={colors.textSecondary}
        multiline={max === 500}
        style={{
          fontFamily: "Body",
          fontSize: 17,
          color: ink,
          padding: 12,
          borderWidth: 1.5,
          borderColor: colors.border,
          borderRadius: 5,
          minHeight: 52,
        }}
      />
    </View>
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
    <View style={{ gap: 9 }}>
      <Label>{label}</Label>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
        {items.map((item) => (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected: item === value }}
            onPress={() => change(item)}
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 4,
              paddingHorizontal: 12,
              minHeight: 48,
              justifyContent: "center",
              backgroundColor: item === value ? lime : paper,
              maxWidth: "100%",
            }}
          >
            <Copy size={14} bold={item === value}>
              {item}
            </Copy>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
export function Month() {
  const { month, select, today } = useFinance();
  return (
    <Row>
      {[-1, 0, 1].map((d) => (
        <Pressable
          key={d}
          accessibilityRole="button"
          accessibilityLabel={
            d === 0
              ? "Go to current month"
              : d < 0
                ? "Previous month"
                : "Next month"
          }
          onPress={() =>
            select(
              d && shift(month, d) !== today.slice(0, 7) ? shift(month, d) : "",
            )
          }
          style={{
            minWidth: 48,
            minHeight: 48,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: d ? ink : paper,
          }}
        >
          {d ? (
            <Copy color={lime} bold size={20}>
              {d < 0 ? "←" : "→"}
            </Copy>
          ) : (
            <>
              <Copy bold>
                {new Date(month + "-01T12:00:00").toLocaleDateString("en-IN", {
                  month: "long",
                  year: "numeric",
                })}
              </Copy>
              {month !== today.slice(0, 7) && <Label>BACK TO THIS MONTH</Label>}
            </>
          )}
        </Pressable>
      ))}
    </Row>
  );
}
type Report = ReturnType<typeof report>;
function Bar({ ratio, dark = false }: { ratio: number; dark?: boolean }) {
  return (
    <View
      style={{
        height: 9,
        backgroundColor: dark ? colors.track : colors.trackLight,
      }}
    >
      <View
        style={{
          height: 9,
          width: `${Math.min(100, ratio * 100)}%`,
          backgroundColor: dark ? lime : ink,
        }}
      />
    </View>
  );
}
export function Summary({ data }: { data: Report }) {
  const { spent, income, limit, remaining } = data;
  return (
    <>
      <Copy display size={inr(spent).length > 9 ? 29 : 46} color={paper}>
        {inr(spent)}
      </Copy>
      <Bar dark ratio={limit ? spent / limit : 0} />
      {remaining === null ? (
        <Copy color={paper}>No monthly budget set</Copy>
      ) : (
        <>
          <Copy color={paper}>
            {((spent / limit) * 100).toLocaleString("en-IN", {
              maximumFractionDigits: 1,
            })}
            % of {inr(limit)} used
          </Copy>
          <Copy color={lime} bold>
            {inr(Math.abs(remaining))}{" "}
            {remaining < 0 ? "above budget" : "remaining"}
          </Copy>
        </>
      )}
      <Row>
        <Label color={paper}>INCOME</Label>
        <Copy color={paper} bold>
          {inr(income)}
        </Copy>
      </Row>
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
          <Label>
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
    <View>
      {rows.map((r) => (
        <Pressable
          key={r.id}
          accessibilityRole="button"
          onPress={() =>
            router.push({ pathname: "/entry", params: { id: r.id } })
          }
          style={({ pressed }) => ({
            paddingVertical: 14,
            borderTopWidth: 1,
            borderColor: colors.border,
            backgroundColor: pressed ? lime : paper,
            gap: 6,
          })}
        >
          <Row>
            <Copy bold>{r.name}</Copy>
            <Copy bold>
              {r.kind === "income" ? "+" : "−"}
              {inr(r.amount)} ›
            </Copy>
          </Row>
          <Copy size={13}>
            {r.date} · {r.category || "Income"}{" "}
            {r.classification ? " / " + r.classification : ""}
          </Copy>
        </Pressable>
      ))}
    </View>
  );
}
export function Recent({ rows }: { rows: Entry[] }) {
  return (
    <>
      <Label>RECENT ACTIVITY</Label>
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
    <Action
      plain
      title="Back"
      icon="arrow-left"
      onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
    />
  );
}
