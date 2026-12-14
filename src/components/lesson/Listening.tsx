"use client";

import { Volume2 } from "lucide-react";
import { useRef, useState } from "react";
import type { ListeningExercise } from "@/content/schema";
import { ChoiceList } from "./ChoiceList";

interface ListeningProps {
  exercise: ListeningExercise;
  locked: boolean;
  onSubmit: (correct: boolean) => void;
}

export function Listening({ exercise, locked, onSubmit }: ListeningProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [audioFailed, setAudioFailed] = useState(false);
  const { src, status } = exercise.audio;
  const hasAudio = status === "recorded" && !!src;

  function play() {
    setAudioFailed(false);
    audioRef.current?.play().catch(() => setAudioFailed(true));
  }

  return (
    <>
      <div className="mb-5 flex items-center gap-4 rounded-3xl bg-forest-soft p-5">
        <button
          type="button"
          onClick={play}
          disabled={!hasAudio}
          aria-label="Play audio"
          className="grid size-16 shrink-0 place-items-center rounded-full bg-forest text-cream shadow-[0_4px_0_0_var(--color-forest-deep)] transition active:translate-y-0.5 active:shadow-none disabled:opacity-50"
        >
          <Volume2 aria-hidden className="size-7" />
        </button>
        <div>
          <p className="font-semibold text-forest">{hasAudio ? "Tap to listen" : "Audio not yet recorded"}</p>
          {!hasAudio && exercise.transcript && <p className="text-sm text-ink-soft">Sample transcript: {exercise.transcript}</p>}
          {audioFailed && <p role="alert" className="text-sm text-terracotta-deep">The audio couldn&apos;t be played. Check your connection and try again.</p>}
        </div>
        {hasAudio && <audio ref={audioRef} src={src} preload="none" onError={() => setAudioFailed(true)} />}
      </div>
      <ChoiceList name={exercise.id} legend={exercise.prompt} choices={exercise.choices} correctChoiceId={exercise.correctChoiceId} locked={locked} onSubmit={onSubmit} />
    </>
  );
}
