import { cn } from "@/lib/cn";

interface MascotProps {
  className?: string;
  /** Supply a title only when the mascot conveys meaning; otherwise it is decorative. */
  title?: string;
}

/**
 * Placeholder grey-crowned crane. Replace the SVG body with the final character art
 * (or swap in <Image>) — the props contract stays the same.
 */
export function Mascot({ className, title }: MascotProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={cn("size-24", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {/* legs */}
      <g stroke="#1c2a24" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M52 92v18M68 92v18M52 110h-6M68 110h-6" />
      </g>
      {/* body, neck, wing */}
      <ellipse cx="60" cy="76" rx="28" ry="22" fill="#8a9a92" />
      <path d="M48 66c-6-16 0-28 8-34l14 2c2 10 0 22 2 34z" fill="#8a9a92" />
      <path d="M44 74c10-12 34-10 40 4-4 12-26 16-40-4z" fill="#f5ebdd" />
      <path d="M52 84c8 4 20 2 28-6-2 10-16 16-28 6z" fill="#e9a23b" />
      {/* head */}
      <circle cx="62" cy="28" r="12" fill="#1c2a24" />
      <ellipse cx="57" cy="32" rx="5" ry="4" fill="#f5ebdd" />
      <circle cx="65" cy="26" r="3" fill="#f5ebdd" />
      <circle cx="66" cy="26" r="1.4" fill="#1c2a24" />
      <path d="M72 27l15 5-15 4z" fill="#3b4a43" />
      <ellipse cx="67" cy="41" rx="3.2" ry="4.5" fill="#c85d42" />
      {/* crown */}
      <g stroke="#e9a23b" strokeWidth="2.5" strokeLinecap="round">
        <path d="M58 18L48 5M61 16L56 2M64 16L64 1M67 17l6-14M70 19l11-11" />
      </g>
      <g fill="#e9a23b">
        <circle cx="48" cy="5" r="2.4" />
        <circle cx="56" cy="2" r="2.4" />
        <circle cx="64" cy="1" r="2.4" />
        <circle cx="73" cy="3" r="2.4" />
        <circle cx="81" cy="8" r="2.4" />
      </g>
    </svg>
  );
}
