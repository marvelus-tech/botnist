import { DemoOrderEntryExperience } from "@/components/DemoOrderEntryExperience";
import { DemoStage } from "@/components/DemoStage";

export default function SampleOrderEntryPage() {
  return (
    <DemoStage className="mx-auto w-full max-w-[var(--max-demo)]">
      <DemoOrderEntryExperience />
    </DemoStage>
  );
}