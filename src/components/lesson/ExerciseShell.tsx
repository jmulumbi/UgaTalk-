import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";

interface ExerciseShellProps {
  prompt: string;
  instruction?: string;
  verified: boolean;
  children: ReactNode;
}

export function ExerciseShell({ prompt, instruction, verified, children }: ExerciseShellProps) {
  return (
    <section>
      <h1 className="font-display text-2xl font-extrabold text-forest md:text-3xl">{prompt}</h1>
      {instruction && <p className="mt-1 text-ink-soft">{instruction}</p>}
      {!verified && <Badge tone="sample" className="mt-2">Sample content</Badge>}
      <div className="mt-6">{children}</div>
    </section>
  );
}
