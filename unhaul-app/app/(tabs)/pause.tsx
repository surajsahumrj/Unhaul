import { useState, useMemo } from "react";
import {
  BrandHeader,
  Page,
  Title,
  Label,
  Panel,
  Copy,
  Action,
  Empty,
  ink,
  paper,
  lime,
} from "../../ui";
import { Choices } from "../../finance/components";
import { useFinance } from "../../finance/context";
import { inr } from "../../finance/ledger";
import { cart } from "../../pause/model";
import { useNow, Item, openWant } from "../../pause/shared";
export default function Pause() {
  const state = useFinance(),
    now = useNow();
  const [tab, set] = useState("Active");
  const { active, archive, pending, avoided } = useMemo(
    () => cart(state.db),
    [state],
  );
  const list = tab === "Active" ? active : archive;
  return (
    <Page>
      <BrandHeader label="PAUSE CART" />
      <Title>YOUR CART CAN WAIT.</Title>
      <Panel backgroundColor={ink}>
        <Label color={lime}>ON PAUSE / {active.length} ACTIVE</Label>
        <Copy display size={38} color={paper}>
          {inr(pending)}
        </Copy>
        <Copy color={paper}>Potential spending, still undecided.</Copy>
      </Panel>
      <Copy bold>{inr(avoided)} estimated spending avoided</Copy>
      <Action title="Pause a want" icon="plus" onPress={() => openWant()} />
      <Choices
        label="YOUR PRODUCTS"
        items={["Active", "Archive"]}
        value={tab}
        change={set}
      />
      {list.length ? (
        list.map((w) => <Item key={w.id} item={w} now={now} />)
      ) : (
        <Empty
          title={tab === "Active" ? "Nothing on pause" : "No archived items"}
          detail={
            tab === "Active"
              ? "Give a want 21 days before deciding."
              : "Decisions and exempt items appear here."
          }
        />
      )}
    </Page>
  );
}
