import Link from "next/link";
import { DemoOrderEntryLauncher } from "@/components/DemoOrderEntryLauncher";
import { DemoStage } from "@/components/DemoStage";

export default function SampleOrderEntryPage() {
  return (
    <DemoStage>
      <div className="mx-auto w-full max-w-[var(--max-demo)] space-y-6">
        <header>
          <Link
            href="/demos"
            className="font-mono-ui text-xs text-[var(--color-muted)] underline"
          >
            All demos
          </Link>
          <h1 className="font-display mt-2 text-4xl">Purchase order entry</h1>
          <p className="mt-2 max-w-2xl text-[var(--color-muted)]">
            A customer emails a PDF purchase order. The app reads customer, parts, quantities, and
            prices, runs checks, and prepares a sales order. You fix anything flagged, then approve
            before data goes to ERP, CRM, folders, or email.
          </p>
        </header>
        <DemoOrderEntryLauncher />
      </div>
    </DemoStage>
  );
}