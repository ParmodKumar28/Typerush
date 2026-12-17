"use client";

import { useEffect } from "react";
import { useTypingStore } from "@/store/typingStore";
import { INPUT_SENTINEL, useTypingEngine } from "@/hooks/useTypingEngine";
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

  const { inputRef, focusInput, handleSoftInput, handleReset } =
    useTypingEngine();

  // Fresh test on arrival, and reset on leave so old results don't replay on return.
  useEffect(() => {
    initializeTest();
    return () => initializeTest();
  }, [initializeTest]);

  if (status === "finished") {
    return <ResultsScreen onRetry={handleReset} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-[1550px] flex-col items-center gap-8 px-6 py-10">
      {status === "idle" && <ModeSelector />}
      <StatsBar />

      <div className="relative w-full" onClick={focusInput}>
        <input
          ref={inputRef}
          type="text"
          defaultValue={INPUT_SENTINEL}
          onInput={handleSoftInput}
          aria-label="Type the words shown"
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="absolute top-1/2 left-1/2 -z-10 h-px w-px text-base opacity-0"
        />
        {words.length ? (
          <WordDisplay />
        ) : (
          <div className="h-[135px] w-full animate-pulse bg-transparent p-6" />
        )}
      </div>

      {status === "idle" && (
        <div className="animate-fade-in flex items-center gap-4">
          <button
            onClick={startTest}
            className="group flex items-center gap-2 rounded-full border border-[var(--accent)] bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-black transition-all duration-200 hover:bg-transparent hover:text-[var(--accent)]"
          >
            Start Test
          </button>
          <RestartButton onClick={handleReset} />
        </div>
      )}
    </div>
  );
}
