import { Guide } from "../../Guide";
export default function Screen() {
  return (
    <Guide
      label="SPEND"
      title="TRACK IT."
      intro="Look at why you spend as well as where your money goes."
      empty="No transactions yet"
      phase={2}
      features="income, budget and expense entry."
      question="WHAT PROMPTED YOUR LAST PURCHASE?"
    />
  );
}
