import { router } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import {
  Page,
  Label,
  Title,
  Action,
  Panel,
  Copy,
  Empty,
  Row,
  ink,
  lime,
} from "../ui";
import { Back, Month, Field, Choices } from "../finance/components";
import { useFinance } from "../finance/context";
import { Picture, pickPhoto } from "../pause/editor";
import { useWrite } from "../pause/shared";
import { kinds, Log, logAction, own } from "../impact/records";
const blank: Log = { item: "", date: "", notes: "", photo: "", kind: "" };
type Activity = Omit<Log, "photo"> & { id: number; hasPhoto: number };
export default function Reuse() {
  const { db, month, today, select } = useFinance(),
    write = useWrite();
  const [mode, choose] = useState("History"),
    [draft, set] = useState(blank),
    [name, label] = useState(""),
    [photo, show] = useState(0);
  const list = db.getAllSync<Activity>(
    "SELECT id,kind,item,date,notes,length(photo)>0 AS hasPhoto FROM actions WHERE date LIKE ? ORDER BY date DESC,id DESC",
    month + "%",
  );
  const inventory = db.getAllSync<{ id: number; name: string }>(
    "SELECT id,name FROM possessions ORDER BY id DESC",
  );
  const change = (k: keyof Log) => (v: string) =>
    set((d) => ({ ...d, [k]: v }));
  function remove(table: "actions" | "possessions", id: number) {
    Alert.alert(
      "Delete this record?",
      table === "possessions"
        ? "Its photo, usage and alternative links will also be removed."
        : "Only this local record will be removed.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () =>
            write(() => db.runSync("DELETE FROM " + table + " WHERE id=?", id)),
        },
      ],
    );
  }
  function submit() {
    if (write(() => logAction(db, draft))) {
      select(
        (draft.date.trim() || today).slice(0, 7) === today.slice(0, 7)
          ? ""
          : draft.date.trim().slice(0, 7),
      );
      set(blank);
      choose("History");
    }
  }
  return (
    <Page full>
      <Back />
      <Title>USE WHAT YOU OWN.</Title>
      <Choices
        label="RETHINK"
        items={["History", "Log activity", "Already Own"]}
        value={mode}
        change={choose}
      />
      {mode === "History" ? (
        <>
          <Month />
          <Panel backgroundColor={lime}>
            <Label color={ink}>{list.length} ACTIVITIES THIS MONTH</Label>
            {kinds.map((k) => (
              <Row key={k}>
                <Copy>{k}</Copy>
                <Copy bold>{list.filter((r) => r.kind === k).length}</Copy>
              </Row>
            ))}
          </Panel>
          {!list.length && (
            <Empty
              title="Nothing logged yet"
              detail="Rewore an outfit or repaired a bag? Add an activity."
            />
          )}
          {list.map((a) => (
            <Panel key={a.id}>
              <Label color={ink}>
                {a.date} / {a.kind.toUpperCase()}
              </Label>
              <Copy bold>{a.item}</Copy>
              {!!a.notes && <Copy>{a.notes}</Copy>}
              {!!a.hasPhoto && (
                <Action
                  plain
                  title={photo === a.id ? "Hide photo" : "View photo"}
                  icon="image"
                  onPress={() => show(photo === a.id ? 0 : a.id)}
                />
              )}
              {a.id === photo && (
                <Picture
                  data={
                    db.getFirstSync<{ photo: string }>(
                      "SELECT photo FROM actions WHERE id=?",
                      a.id,
                    )?.photo || ""
                  }
                />
              )}
              <Action
                plain
                title="Delete activity"
                icon="trash-2"
                tone="danger"
                onPress={() => remove("actions", a.id)}
              />
            </Panel>
          ))}
        </>
      ) : mode === "Already Own" ? (
        <>
          <Copy>
            Before buying, check whether something here could serve the same
            purpose.
          </Copy>
          <Field
            label="QUICK ADD · POSSESSION"
            hint="Black jacket"
            value={name}
            change={label}
          />
          <Action
            title="Add to Already Own"
            icon="plus"
            onPress={() => {
              if (write(() => own(db, name))) label("");
            }}
          />
          <Action
            title="Manage inventory & usage"
            icon="package"
            onPress={() => router.push("/inventory")}
          />
          {inventory.map((p) => (
            <Panel key={p.id}>
              <Copy bold>{p.name}</Copy>
              <Action
                title="Log an activity"
                onPress={() => {
                  change("item")(p.name);
                  choose("Log activity");
                }}
              />
              <Action
                plain
                title="Remove from inventory"
                icon="trash-2"
                tone="danger"
                onPress={() => remove("possessions", p.id)}
              />
            </Panel>
          ))}
        </>
      ) : (
        <>
          <Choices
            label="ACTIVITY"
            items={kinds}
            value={draft.kind}
            change={change("kind")}
          />
          <Field label="ITEM" value={draft.item} change={change("item")} />
          <Field
            label="DATE · YYYY-MM-DD · BLANK FOR TODAY"
            hint={today}
            value={draft.date}
            change={change("date")}
          />
          <Field
            label="NOTES · OPTIONAL"
            value={draft.notes}
            max={500}
            change={change("notes")}
          />
          <Picture data={draft.photo} />
          <Action
            plain
            title={draft.photo ? "Remove photo" : "Choose a photo · optional"}
            icon="image"
            onPress={() =>
              draft.photo ? change("photo")("") : pickPhoto(change("photo"))
            }
          />
          <Action title="Save activity" icon="check" onPress={submit} />
        </>
      )}
    </Page>
  );
}
