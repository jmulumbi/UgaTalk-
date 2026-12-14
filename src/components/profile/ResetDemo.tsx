"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useProgress } from "@/hooks/useProgress";

export function ResetDemo() {
  const { resetProgress } = useProgress();
  const [confirming, setConfirming] = useState(false);

  return (
    <Card className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="font-display text-lg font-bold text-forest">Reset demo progress</h2>
        <p className="text-sm text-ink-soft">Clears XP, lessons and achievements saved in this browser and restores the sample data.</p>
      </div>
      {confirming ? (
        <div className="flex gap-2">
          <Button variant="danger" onClick={async () => { await resetProgress(); setConfirming(false); }}>Yes, reset</Button>
          <Button variant="outline" onClick={() => setConfirming(false)}>Cancel</Button>
        </div>
      ) : (
        <Button variant="outline" onClick={() => setConfirming(true)}>Reset</Button>
      )}
    </Card>
  );
}
