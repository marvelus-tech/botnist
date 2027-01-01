import { DemoOrderEntryExperience } from "@/components/DemoOrderEntryExperience";
import { DemoStage } from "@/components/DemoStage";

export default function SampleOrderEntryPage() {
  return (
    <DemoStage
      backdrop={false}
      className="mx-auto w-full max-w-[var(--max-demo)]"
    >
      <DemoOrderEntryExperience />
    </DemoStage>
  );
}