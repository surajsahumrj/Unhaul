import { useState } from "react";
import { Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import {
  Page,
  Title,
  Label,
  Copy,
  Action,
  BackLink,
  Empty,
  Panel,
  ink,
  useHardwareBack,
} from "../ui";
import { Back, Field, Choices } from "../finance/components";
import { useFinance } from "../finance/context";
import { options, decimal, inr } from "../finance/ledger";
import { Picture, pickPhoto } from "../pause/editor";
import { useWrite } from "../pause/shared";
import {
  conditions,
  Item,
  ItemForm,
  alternative,
  inventory,
  logUse,
  storeItem,
} from "../personal/model";
const blank: ItemForm = {
  name: "",
  category: "Other",
  condition: "Good",
  purchased: "",
  cost: "",
  photo: "",
};
export default function Inventory() {
  const { db, today } = useFinance(),
    write = useWrite(),
    { want } = useLocalSearchParams<{ want?: string }>();
  const [query, search] = useState(""),
    [cat, category] = useState(""),
    [state, condition] = useState(""),
    [id, edit] = useState<number | null>(null),
    [draft, set] = useState(blank),
    [usage, view] = useState(0),
    [date, when] = useState(""),
    [limit, more] = useState(20);
  const cats = options(db, "categories");
  useHardwareBack(() => {
    if (id === null) return false;
    set(blank);
    edit(null);
    return true;
  });
  const change = (k: keyof ItemForm) => (s: string) =>
    set((old) => ({ ...old, [k]: s }));
  if (id !== null)
    return (
      <Page full key="editor">
        <BackLink
          title="Cancel"
          onPress={() => {
            set(blank);
            edit(null);
          }}
        />
        <Title>{id ? "EDIT ITEM." : "ADD ITEM."}</Title>
        <Field label="ITEM" value={draft.name} change={change("name")} />
        <Choices
          label="CATEGORY"
          items={cats}
          value={draft.category}
          change={change("category")}
        />
        <Choices
          label="CONDITION"
          items={conditions}
          value={draft.condition}
          change={change("condition")}
        />
        <Field
          label="PURCHASE DATE · OPTIONAL"
          hint="YYYY-MM-DD"
          value={draft.purchased}
          change={change("purchased")}
        />
        <Field
          money
          label="PRICE PAID (₹) · OPTIONAL"
          value={draft.cost}
          change={change("cost")}
        />
        <Picture data={draft.photo} />
        <Action
          plain
          icon="image"
          title={draft.photo ? "Remove photo" : "Attach photo"}
          onPress={() =>
            draft.photo ? change("photo")("") : pickPhoto(change("photo"))
          }
        />
        <Action
          title="Save item"
          icon="check"
          onPress={() => {
            if (write(() => storeItem(db, draft, id || undefined))) {
              edit(null);
              set(blank);
              search("");
              category("");
              condition("");
            }
          }}
        />
      </Page>
    );
  const list = inventory(db, query, cat, state);
  return (
    <Page full key="list">
      <Back />
      <Title>ALREADY OWN.</Title>
      {!!want && (
        <Copy>
          Select a possession that could meet the same need. Linking it keeps
          your pause active.
        </Copy>
      )}
      <Action title="Add item" icon="plus" onPress={() => edit(0)} />
      <Field label="SEARCH BY NAME" value={query} change={search} />
      <Choices
        label="CATEGORY · TAP AGAIN TO CLEAR"
        items={cats}
        value={cat}
        change={(v) => category(v === cat ? "" : v)}
      />
      <Choices
        label="CONDITION · TAP AGAIN TO CLEAR"
        items={conditions}
        value={state}
        change={(v) => condition(v === state ? "" : v)}
      />
      {!list.length && (
        <Empty
          title="No matching items"
          detail="Add a possession or adjust your search and filters."
        />
      )}
      {list.slice(0, limit).map((p) => (
        <Panel key={p.id}>
          <Label color={ink}>
            {p.category.toUpperCase()} / {p.condition.toUpperCase()}
          </Label>
          <Copy bold size={20}>
            {p.name}
          </Copy>
          <Copy>
            {p.times} uses {p.last ? "· Last used " + p.last : ""}
          </Copy>
          {(!!p.purchased || p.cost !== null) && (
            <Copy>
              {p.purchased || ""} {p.cost !== null ? inr(p.cost) : ""}
            </Copy>
          )}
          {!!want && (
            <Action
              title="Link as alternative"
              onPress={() => {
                if (write(() => alternative(db, Number(want), p.id)))
                  router.back();
              }}
            />
          )}
          <Action
            plain
            title={usage === p.id ? "Close details" : "Photo & usage"}
            onPress={() => {
              view(usage === p.id ? 0 : p.id);
              when("");
            }}
          />
          {usage === p.id && (
            <>
              <Picture
                data={
                  db.getFirstSync<Item>(
                    "SELECT photo FROM possessions WHERE id=?",
                    p.id,
                  )?.photo || ""
                }
              />
              <Field
                label="USED ON · BLANK FOR TODAY"
                hint={today}
                value={date}
                change={when}
              />
              <Action
                title="Record one use"
                onPress={() => {
                  if (write(() => logUse(db, p.id, date.trim() || today)))
                    when("");
                }}
              />
              {db
                .getAllSync<{
                  day: string;
                  id: number;
                }>("SELECT day,id FROM uses WHERE item=? ORDER BY day DESC,id DESC LIMIT 10", p.id)
                .map((u) => (
                  <Action
                    plain
                    key={u.id}
                    title={u.day + " · Remove use"}
                    icon="x"
                    onPress={() =>
                      Alert.alert("Remove this use?", u.day, [
                        { text: "Cancel", style: "cancel" },
                        {
                          text: "Remove",
                          style: "destructive",
                          onPress: () =>
                            write(() =>
                              db.runSync("DELETE FROM uses WHERE id=?", u.id),
                            ),
                        },
                      ])
                    }
                  />
                ))}
            </>
          )}
          <Action
            plain
            title="Edit item"
            icon="edit"
            onPress={() => {
              const row = db.getFirstSync<Item>(
                "SELECT * FROM possessions WHERE id=?",
                p.id,
              )!;
              set({
                ...row,
                cost: row.cost === null ? "" : decimal(row.cost),
                purchased: row.purchased ?? "",
              });
              edit(p.id);
            }}
          />
          <Action
            plain
            title="Delete item"
            icon="trash-2"
            tone="danger"
            onPress={() =>
              Alert.alert(
                "Delete " + p.name + "?",
                "Its photo, usage and alternative links will be removed. Pauses and activities stay.",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Delete",
                    style: "destructive",
                    onPress: () =>
                      write(() =>
                        db.runSync("DELETE FROM possessions WHERE id=?", p.id),
                      ),
                  },
                ],
              )
            }
          />
        </Panel>
      ))}
      {limit < list.length && (
        <Action plain title="Show more" onPress={() => more(limit + 20)} />
      )}
    </Page>
  );
}
