import { Check } from "lucide-react";

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function GoalRing({ value, goal }: { value: number; goal: number }) {
  const pct = goal > 0 ? Math.min(1, value / goal) : 0;
  const reached = value >= goal;
  return (
    <div className="relative size-28 shrink-0" role="img" aria-label={`Daily goal: ${value} of ${goal} XP`}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth="10" className="stroke-cream-deep" />
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          className="stroke-ochre transition-[stroke-dashoffset] duration-700"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - pct)}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        {reached ? (
          <Check aria-hidden className="size-9 text-forest" />
        ) : (
          <p className="font-display leading-tight font-extrabold text-forest">
            <span className="text-2xl">{value}</span>
            <span className="block text-xs font-semibold text-ink-soft">of {goal} XP</span>
          </p>
        )}
      </div>
    </div>
  );
}
