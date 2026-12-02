import { Section } from "@/components/ui/section";
import { Work } from "@/components/work/work";

export function SelectedWork() {
  return (
    <Section id="work" number="03" title="Selected work" kicker={<>Case studies, <em className="whitespace-nowrap">problem to launch.</em></>} kickerGap="mb-8 md:mb-10">
      <Work />
    </Section>
  );
}
