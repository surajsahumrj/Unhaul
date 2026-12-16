import {
  Page,
  BrandHeader,
  Label,
  Title,
  Panel,
  Copy,
  Empty,
  ink,
  lime,
  paper,
} from "./ui";
export function Guide({
  label,
  title,
  intro,
  empty,
  phase,
  features,
  question,
}: {
  label: string;
  title: string;
  intro: string;
  empty: string;
  phase: number;
  features: string;
  question: string;
}) {
  return (
    <Page>
      <BrandHeader label={label} />
      <Title>{title}</Title>
      <Copy>{intro}</Copy>
      <Panel backgroundColor={ink}>
        <Label color={lime}>THINK AGAIN // {label}</Label>
        <Copy display size={32} color={paper}>
          {question}
        </Copy>
      </Panel>
      <Empty
        title={empty}
        detail={"Planned for Phase " + phase + " — " + features}
      />
    </Page>
  );
}
