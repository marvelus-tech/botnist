export function HalftoneDivider({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`w-full text-ink opacity-35 ${className}`}
      height="28"
      viewBox="0 0 800 28"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <pattern id="halftone-dots" x="0" y="0" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="800" height="28" fill="url(#halftone-dots)" />
    </svg>
  )
}