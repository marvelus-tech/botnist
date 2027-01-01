import { DemoInboxBackdrop } from "@/components/DemoInboxBackdrop";

export function DemoStage({
  children,
  className = "",
  backdrop = true,
}: {
  children: React.ReactNode;
  className?: string;
  /** Inbox peek behind launcher; off on review so headings stay clear. */
  backdrop?: boolean;
}) {
  return (
    <div className={`demo-stage relative isolate ${className}`}>
      {backdrop ? <DemoInboxBackdrop /> : null}
      <div className="demo-foreground relative z-10 pt-2">{children}</div>
    </div>
  );
}