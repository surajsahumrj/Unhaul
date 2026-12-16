import { usePrefs } from "../preferences";
import { useState } from "react";
import { Alert, Pressable, Switch } from "react-native";
import { Back } from "../finance/components";
import { useFinance } from "../finance/context";
import {
  colors,
  Page,
  Label,
  Title,
  Panel,
  Row,
  Action,
  Copy,
  Empty,
  ink,
  lime,
} from "../ui";
import { stamp, useWrite } from "../pause/shared";
import {
  archive,
  eligible,
  full,
  Privacy,
  redact,
  Slip,
} from "../impact/receipt";
import { Ticket } from "../impact/ticket";
export default function Receipts() {
  const initial = usePrefs().prefs.mask
    ? { names: false, prices: false, date: false }
    : full;
  const { db } = useFinance(),
    write = useWrite();
  const history = db.getAllSync<{
    id: number;
    created: number;
  }>("SELECT id,created FROM receipts ORDER BY id DESC");
  const [existing, view] = useState<number | null>(null),
    [excluded, exclude] = useState<number[]>([]),
    [show, change] = useState(initial);
  const saved = existing
    ? db.getFirstSync<{ id: number; snapshot: string }>(
        "SELECT id,snapshot FROM receipts WHERE id=?",
        existing,
      )
    : null;
  const original: Slip = saved ? JSON.parse(saved.snapshot) : eligible(db);
  const slip = redact(original, excluded, show);
  function select(id: number | null) {
    view(id);
    exclude([]);
    change(initial);
  }
  return (
    <Page full key={existing ?? "current"}>
      <Back />
      <Title>RECEIPTS.</Title>
      {saved ? (
        <Action
          plain
          title="Back to current decisions"
          onPress={() => select(null)}
        />
      ) : (
        <Copy>
          Choose which skipped purchases to include. Only the preview below goes
          into the PNG.
        </Copy>
      )}
      {original.lines.length ? (
        <>
          <Label>
            {saved ? "SAVED COPY" : "ALL TIME"} / TAP TO INCLUDE OR EXCLUDE
          </Label>
          {original.lines.map((line, i) => (
            <Pressable
              key={i}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: !excluded.includes(i) }}
              onPress={() =>
                exclude(
                  excluded.includes(i)
                    ? excluded.filter((n) => n !== i)
                    : [...excluded, i],
                )
              }
              style={{
                minHeight: 48,
                justifyContent: "center",
                borderBottomWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Copy bold>
                {excluded.includes(i) ? "−  " : "✓  "}
                {line.name}
              </Copy>
            </Pressable>
          ))}
          <Panel>
            {(["names", "prices", "date"] as (keyof Privacy)[]).map(
              (key, i) => (
                <Row key={key}>
                  <Copy>
                    {
                      [
                        "Show product names",
                        "Show amounts and total",
                        "Show receipt date",
                      ][i]
                    }
                  </Copy>
                  <Switch
                    accessibilityLabel={"Show " + key}
                    value={show[key]}
                    trackColor={{ true: lime }}
                    thumbColor={ink}
                    onValueChange={(v) => change({ ...show, [key]: v })}
                  />
                </Row>
              ),
            )}
          </Panel>
          {slip.lines.length ? (
            <>
              <Label>IMAGE PREVIEW</Label>
              <Ticket key={JSON.stringify(slip)} slip={slip} />
              <Action
                plain
                icon="bookmark"
                title="Save preview to history"
                onPress={() => {
                  if (write(() => archive(db, slip)))
                    Alert.alert(
                      "Saved locally",
                      "Receipt history is separate from your impact totals.",
                    );
                }}
              />
            </>
          ) : (
            <Copy>Select an item to preview.</Copy>
          )}
          {saved && (
            <Action
              plain
              icon="trash-2"
              title="Delete this saved copy"
              onPress={() =>
                Alert.alert(
                  "Remove this receipt?",
                  "Product decisions will stay unchanged.",
                  [
                    { text: "Cancel" },
                    {
                      text: "Delete",
                      style: "destructive",
                      onPress: () => {
                        if (
                          write(() =>
                            db.runSync(
                              "DELETE FROM receipts WHERE id=?",
                              saved.id,
                            ),
                          )
                        )
                          select(null);
                      },
                    },
                  ],
                )
              }
            />
          )}
        </>
      ) : (
        <Empty
          title="No skipped purchases yet"
          detail="UNHAUL IT and REUSE INSTEAD decisions will appear here."
        />
      )}
      <Label>RECEIPT HISTORY / {history.length}</Label>
      <Copy size={13}>
        Saved copies keep the visible details even if a product is later
        deleted. Remove copies here separately.
      </Copy>
      {history.map((h) => (
        <Action
          plain
          key={h.id}
          title={"#" + h.id + " · " + stamp(h.created)}
          onPress={() => select(h.id)}
        />
      ))}
    </Page>
  );
}
