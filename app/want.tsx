import { useState } from "react";
import { Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Action, Page, Panel, Copy, Label, Row, lime } from "../ui";
import { useFinance } from "../finance/context";
import { inr } from "../finance/ledger";
import { get, erase, photo, Decision, Reflection } from "../pause/model";
import { stamp, useNow, useWrite } from "../pause/shared";
import { Editor, Picture } from "../pause/editor";
import { Journey, Review, previewTime } from "../pause/reflection";
import { Decide } from "../pause/decision";
import { Purchase } from "../pause/purchase";
export default function WantScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>(),
    { db } = useFinance(),
    write = useWrite();
  const [editing, edit] = useState(false),
    [preview, simulate] = useState("Live");
  const live = useNow();
  const item = id ? get(db, Number(id)) : null;
  function back() {
    if (router.canGoBack()) router.back();
    else router.replace("/pause");
  }
  if (id && !item)
    return (
      <Page full>
        <Action title="Back to cart" onPress={back} />
      </Page>
    );
  if (!item || editing)
    return (
      <Editor
        item={item ?? undefined}
        close={() => (item ? edit(false) : back())}
        saved={(key) => {
          if (item) edit(false);
          else router.replace({ pathname: "/want", params: { id: key } });
        }}
      />
    );
  const active = item.status === "Active",
    editable = active || item.status === "Exempt";
  const rows = db.getAllSync<Reflection>(
    "SELECT * FROM reflections WHERE want=? ORDER BY round DESC,at",
    item.id,
  );
  const history = db.getAllSync<Decision>(
    "SELECT * FROM decisions WHERE want=? ORDER BY round DESC",
    item.id,
  );
  const now = previewTime(item, preview, live);
  return (
    <Page full key={item.status + item.round}>
      <Action title="Back" plain icon="arrow-left" onPress={back} />
      <Label>PAUSE CART / {item.status.toUpperCase()}</Label>
      <Panel backgroundColor={lime}>
        <Copy display size={32}>
          {item.name}
        </Copy>
        <Row>
          <Copy bold>{inr(item.price)}</Copy>
          <Label>{item.category}</Label>
        </Row>
        <Picture data={photo(db, item.id)} />
        <Copy>{item.reason}</Copy>
        <Copy bold>
          {item.motivation} · {item.urgency}
        </Copy>
        {!!item.link && <Copy size={13}>{item.link}</Copy>}
        <Copy size={13}>
          Added {stamp(item.created)}
          {item.urge ? " · Initial urge " + item.urge + "/5" : ""}
        </Copy>
      </Panel>
      {editable && (
        <Action
          title="Edit product"
          icon="edit"
          plain
          onPress={() => edit(true)}
        />
      )}
      {active && (
        <Journey
          item={item}
          now={now}
          preview={preview}
          simulate={simulate}
          rows={rows}
        />
      )}
      {editable && (
        <Decide item={item} now={now} finished={() => simulate("Live")} />
      )}
      {item.status === "BUY INTENTIONALLY" && <Purchase item={item} />}
      {history.length > 0 && <Label>DECISION HISTORY</Label>}
      {history.map((d) => (
        <Panel key={d.round}>
          <Label>
            ROUND {d.round} {d.early ? "· ENDED EARLY" : ""}
          </Label>
          <Copy bold>{d.choice}</Copy>
          {d.start !== null && <Copy size={13}>Started {stamp(d.start)}</Copy>}
          <Copy>
            {stamp(d.at)}
            {d.urge ? " · Urge " + d.urge + "/5" : ""}
          </Copy>
        </Panel>
      ))}
      {rows
        .filter((r) => !active || r.round !== item.round)
        .map((r) => (
          <Review key={r.round + r.step} row={r} />
        ))}
      <Action
        title="Delete product"
        icon="trash-2"
        plain
        onPress={() =>
          Alert.alert(
            "Delete " + item.name + "?",
            "This removes its photo, reflections, decisions and contribution to totals. Any expense stays in Spend.",
            [
              { text: "Cancel" },
              {
                text: "Delete",
                style: "destructive",
                onPress: () => {
                  if (write(() => erase(db, item.id))) back();
                },
              },
            ],
          )
        }
      />
    </Page>
  );
}
