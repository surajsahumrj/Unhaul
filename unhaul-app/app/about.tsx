import { Back } from "../finance/components";
import { Wordmark, Page, Title, Label, Panel, Copy, lime } from "../ui";
export default function About() {
  return (
    <Page full>
      <Back />
      <Wordmark width={200} />
      <Title>DON’T BUY THE HYPE.</Title>
      <Copy size={18}>
        A haul video can make someone else’s shopping list feel like yours.
        UNHAUL gives you a moment to ask what you actually need.
      </Copy>
      <Panel backgroundColor={lime}>
        <Label>UN SUSTAINABLE DEVELOPMENT GOAL 12</Label>
        <Copy display size={28}>
          RESPONSIBLE CONSUMPTION AND PRODUCTION
        </Copy>
        <Copy>
          Repairing a bag, swapping clothes or reusing a container can help
          prevent waste. These choices support the reuse and prevention goals of
          target 12.5.
        </Copy>
      </Panel>
      <Copy>
        Our 21-day pause is a campaign challenge. Choose what works for you,
        including buying something you need.
      </Copy>
      <Label>PAUSE. QUESTION. CHOOSE.</Label>
    </Page>
  );
}
