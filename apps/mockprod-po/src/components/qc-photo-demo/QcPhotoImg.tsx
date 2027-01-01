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
        : variant === "crop-left-third"
          ? "object-[18%_center]"
          : variant === "crop-right-third"
            ? "object-[82%_center]"
            : variant === "crop-control-panel"
              ? "object-[88%_78%]"
              : variant === "crop-shelving"
                ? "object-[52%_52%]"
                : variant === "crop-tight"
                  ? "object-[50%_35%]"
                  : "object-center";

  const scale =
    variant === "crop-left-third" || variant === "crop-right-third"
      ? "scale-[1.65]"
      : variant === "crop-control-panel"
        ? "scale-[2.4]"
        : variant === "crop-shelving"
          ? "scale-150"
          : variant === "crop-tight"
            ? "scale-125"
            : "";

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        src={src}
        alt={alt}
        className={`h-full w-full object-cover ${pos} ${scale} ${flip ? "-scale-x-100" : ""} ${scale ? "origin-center" : ""}`}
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