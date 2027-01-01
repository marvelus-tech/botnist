import { DemoInboxBackdrop } from "@/components/DemoInboxBackdrop";

export function DemoStage({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`demo-stage relative ${className}`}>
      <DemoInboxBackdrop />
      <div className="demo-foreground relative z-10">{children}</div>
    </div>
  );
}