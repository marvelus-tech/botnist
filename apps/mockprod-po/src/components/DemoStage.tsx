import { DemoInboxBackdrop } from "@/components/DemoInboxBackdrop";

export function DemoStage({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`demo-stage relative isolate ${className}`}>
      <DemoInboxBackdrop />
      <div className="demo-foreground relative z-10 pt-2">{children}</div>
    </div>
  );
}