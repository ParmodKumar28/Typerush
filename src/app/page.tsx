"use client";

import { useEffect, useRef } from "react";
import { useTypingStore } from "@/store/typingStore";
import { useTypingEngine } from "@/hooks/useTypingEngine";
import ModeSelector from "@/components/typing/ModeSelector";
import StatsBar from "@/components/typing/StatsBar";
import WordDisplay from "@/components/typing/WordDisplay";
import RestartButton from "@/components/typing/RestartButton";
import ResultsScreen from "@/components/results/ResultsScreen";

export default function HomePage() {
  const status = useTypingStore((state) => state.status);
  const words = useTypingStore((state) => state.words);
  const initializeTest = useTypingStore((state) => state.initializeTest);
  const startTest = useTypingStore((state) => state.startTest);
  const finishTest = useTypingStore((state) => state.finishTest);

  const { handleReset } = useTypingEngine();
  const hasInitializedRef = useRef(false);

  useEffect(() => {
    if (!hasInitializedRef.current) {
      initializeTest();
      hasInitializedRef.current = true;
    }
  }, [initializeTest]);

  if (status === "finished") {
    return <ResultsScreen onRetry={handleReset} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-8 px-6 py-12">
      {status === "idle" && <ModeSelector />}
      <StatsBar />

      <div className="w-full">
        {words.length ? (
          <WordDisplay />
        ) : (
          <div className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
            Loading words...
          </div>
        )}
      </div>

      {status === "running" && (
        <button
          onClick={finishTest}
          className="group flex items-center gap-2 rounded-full border border-red-500/20 bg-red-950/10 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-red-400 transition-all duration-200 hover:border-red-500/40 hover:bg-red-500/20 cursor-pointer"
        >
          Stop Test
        </button>
      )}

      {status === "idle" && (
        <div className="flex items-center gap-4 animate-fade-in">
          <button
            onClick={startTest}
            className="group flex items-center gap-2 rounded-full border border-[var(--accent)] bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-black transition-all duration-200 hover:bg-transparent hover:text-[var(--accent)] cursor-pointer"
          >
            Start Test
          </button>
          <RestartButton />
        </div>
      )}
    </div>
  );
}
