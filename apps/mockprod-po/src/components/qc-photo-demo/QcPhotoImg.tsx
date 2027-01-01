import type { QcImageVariant } from "@/lib/qc-photo-demo/assets";

export function QcPhotoImg({
  src,
  variant = "default",
  packagingOverlay,
  className = "",
  alt = "",
}: {
  src: string;
  variant?: QcImageVariant;
  packagingOverlay?: boolean;
  className?: string;
  alt?: string;
}) {
  const flip = variant === "flip";
  const pos =
    variant === "crop-left"
      ? "object-[center_30%]"
      : variant === "crop-right"
        ? "object-[70%_center]"
        : variant === "crop-tight"
          ? "object-[50%_35%] scale-125"
          : "object-center";

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        src={src}
        alt={alt}
        className={`h-full w-full object-cover ${pos} ${flip ? "-scale-x-100" : ""} ${variant === "crop-tight" ? "origin-center" : ""}`}
        loading="eager"
        decoding="async"
      />
      {packagingOverlay ? (
        <div
          className="pointer-events-none absolute bottom-[14%] left-[6%] right-[6%] rounded border border-[var(--color-border)] bg-white/95 px-2 py-1.5 text-[9px] leading-tight shadow-md"
          aria-hidden
        >
          <div className="font-bold tracking-wide text-[var(--color-ink)]">OAKMERE INDUSTRIAL</div>
          <div className="font-mono-ui text-[8px] text-[var(--color-muted)]">
            Ship: Fort Wayne, IN · JOB 24-127 · UC-4824-3
          </div>
        </div>
      ) : null}
    </div>
  );
}