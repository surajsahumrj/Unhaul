import { useState } from "react";
import { Page, Title, Label, Copy, Panel, Row, Action, lime } from "../ui";
import { Back, Field } from "../finance/components";
import { inr, InputError } from "../finance/ledger";
import { calculate } from "../impact/records";
export default function Calculator() {
  const [price, set] = useState(""),
    [discount, off] = useState("0"),
    [uses, count] = useState("");
  let result, error;
  try {
    if (price && uses) result = calculate(price, discount, uses);
  } catch (e) {
    error = e instanceof InputError ? e.message : "Check your numbers.";
  }
  return (
    <Page full>
      <Back />
      <Title>REAL COST.</Title>
      <Label>{"A SALE IS NOT A SAVING IF YOU DIDN'T NEED THE PRODUCT."}</Label>
      <Field money value={price} change={set} label="ORIGINAL PRICE (₹)" />
      <Field money value={discount} change={off} label="DISCOUNT (%)" />
      <Field
        money
        value={uses}
        change={count}
        label="EXPECTED NUMBER OF USES"
      />
      {result ? (
        <Panel backgroundColor={lime}>
          <Label>ESTIMATED COST PER USE</Label>
          <Copy display size={40}>
            {inr(result.perUse)}
          </Copy>
          <Row>
            <Copy>Final price</Copy>
            <Copy bold>{inr(result.final)}</Copy>
          </Row>
          <Row>
            <Copy>Potential spending avoided</Copy>
            <Copy bold>{inr(result.potential)}</Copy>
          </Row>
        </Panel>
      ) : (
        <Copy>{error || "Enter the price and expected uses to compare."}</Copy>
      )}
      <Copy>This estimate stays out of your budget and impact totals.</Copy>
      <Action
        plain
        title="Reset"
        icon="rotate-ccw"
        onPress={() => {
          set("");
          off("0");
          count("");
        }}
      />
    </Page>
  );
}
