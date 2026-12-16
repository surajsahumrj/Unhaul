import { cart } from "../../pause/model";
import { useFinance } from "../../finance/context";
import { inr } from "../../finance/ledger";
import { Guide } from "../../Guide";
export default function Screen() {
  return (
    <Guide
      label="IMPACT"
      title="RETHINK IT."
      intro="Estimated spending avoided is the value of purchases you decide against. It does not put money into your account."
      empty={inr(cart(useFinance().db).avoided) + " estimated spending avoided"}
      phase={4}
      features="receipts, reuse logs and cost per use."
      question="CAN YOU REPAIR IT OR WEAR IT AGAIN?"
    />
  );
}
