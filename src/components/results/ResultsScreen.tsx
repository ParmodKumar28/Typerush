"use client";

import { useEffect, useRef } from "react";
import { useTypingStore } from "@/store/typingStore";
import { useSettingsStore } from "@/store/settingsStore";
import { useProfileStore } from "@/store/profileStore";
import { playVictorySound, playKeyClick } from "@/utils/soundEffects";
import { triggerConfetti } from "@/utils/confetti";
import {
  IconTrophy,
  IconTrendingUp,
  IconTrendingDown,
  IconMinus,
  IconRefresh,
} from "@tabler/icons-react";
import { motion } from "framer-motion";
import WpmGraph from "./WpmGraph";

interface Props {
  onRetry: () => void;
}

function getMotivationalMessage(
  wpm: number,
  isBest: boolean,
  isBetter: boolean
): string {
  if (isBest) return "NEW ALL-TIME PERSONAL BEST! Outstanding speed! 🔥🏆";
  if (isBetter) return "Better than your last run! Great progress! ⚡";
  if (wpm >= 100) return "Top-tier speed! Keep it up! ⚡";
  if (wpm >= 70) return "Solid pace! Staying consistent! 💪";
  return "Practice makes perfect! Push for the next level! 🎯";
}

export default function ResultsScreen({ onRetry }: Props) {
  const { result, stoppedEarly } = useTypingStore();
  const { soundEnabled, soundVolume, soundPreset } = useSettingsStore();
  const history = useProfileStore((state) => state.history);
  const confettiTriggeredRef = useRef(false);

  const wpm = result?.wpm ?? 0;
  const accuracy = result?.accuracy ?? 0;
  const mistakes = result?.mistakes ?? 0;
  const timeMode = result?.timeMode ?? 15;
  const wpmTimeline = result?.wpmTimeline ?? [];
  const timestamp = result?.timestamp ?? 0;

  // Filter previous tests for the same time category BEFORE this test
  const previousCategoryTests = history.filter(
    (t) => t.timeMode === timeMode && t.timestamp !== timestamp
  );

  // History is stored newest first.
  const lastTest = previousCategoryTests[0] ?? null;

  const previousBestWpm = previousCategoryTests.length
    ? Math.max(...previousCategoryTests.map((t) => t.wpm))
    : 0;

  // Accurate conditions: Only true if there WERE previous tests and this test beat the record/last run
  const isNewPersonalBest =
    !stoppedEarly &&
    result !== null &&
    previousCategoryTests.length > 0 &&
    wpm > previousBestWpm;
  const diffVsLast =
    !stoppedEarly && result !== null && lastTest ? wpm - lastTest.wpm : null;
  const isBetterThanLast = diffVsLast !== null && diffVsLast > 0;

  useEffect(() => {
    if (!result) return;
    if (!confettiTriggeredRef.current) {
      confettiTriggeredRef.current = true;

      if (isNewPersonalBest) {
        // Genuine ALL-TIME Personal Best! Pro gold sparkle burst + Triumphant Victory Arpeggio
        triggerConfetti("pro-best");
        if (soundEnabled) playVictorySound(wpm, soundVolume);
      } else if (isBetterThanLast) {
        // Beat last test! Clean subtle neon sparkle burst + soft chime
        triggerConfetti("subtle");
        if (soundEnabled) playVictorySound(wpm, soundVolume * 0.5);
      } else {
        // Normal / Lower test: NO CONFETTI! Just subtle soft click audio
        if (soundEnabled) playKeyClick(soundPreset, soundVolume * 0.5, false);
      }
    }
  }, [
    result,
    isNewPersonalBest,
    isBetterThanLast,
    soundEnabled,
    soundVolume,
    soundPreset,
    wpm,
  ]);

  if (!result) return null;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-6 py-12">
      {/* Top Stats Row */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* WPM — Big Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 md:col-span-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium tracking-widest text-[var(--muted)] uppercase">
              Typing Speed ({timeMode}s)
            </span>

            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2">
              {isNewPersonalBest && (
                <span className="inline-flex animate-pulse items-center gap-1.5 rounded-full border border-yellow-500/40 bg-yellow-500/10 px-3 py-1 text-xs font-extrabold text-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.25)]">
                  <IconTrophy size={14} /> NEW PERSONAL BEST!
                </span>
              )}

              {diffVsLast !== null && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                    diffVsLast > 0
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                      : diffVsLast < 0
                        ? "border-red-500/30 bg-red-500/10 text-red-400"
                        : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)]"
                  }`}
                >
                  {diffVsLast > 0 ? (
                    <>
                      <IconTrendingUp size={14} /> +{diffVsLast} WPM vs Last
                      Test
                    </>
                  ) : diffVsLast < 0 ? (
                    <>
                      <IconTrendingDown size={14} /> {diffVsLast} WPM vs Last
                      Test
                    </>
                  ) : (
                    <>
                      <IconMinus size={14} /> Same as Last Test
                    </>
                  )}
                </span>
              )}
            </div>
          </div>

          <div className="my-2 flex items-end gap-2">
            <motion.span
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2, type: "spring" }}
              className="font-mono text-8xl leading-none font-bold text-[var(--accent)]"
            >
              {wpm}
            </motion.span>
            <span className="mb-2 text-2xl text-[var(--muted)]">WPM</span>
          </div>

          <p className="text-sm font-medium text-[var(--muted)]">
            {stoppedEarly
              ? "Stopped early, so this run was not saved to your history."
              : getMotivationalMessage(
                  wpm,
                  isNewPersonalBest,
                  isBetterThanLast
                )}
          </p>
        </motion.div>

        {/* Right Stats */}
        <div className="flex flex-col gap-4">
          {/* Accuracy */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="flex flex-1 flex-col gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
          >
            <span className="text-xs font-medium tracking-widest text-[var(--muted)] uppercase">
              Accuracy
            </span>
            <span className="font-mono text-4xl font-bold text-[var(--foreground)]">
              {accuracy}
              <span className="text-xl text-[var(--muted)]">%</span>
            </span>
          </motion.div>

          {/* Mistakes + Time */}
          <div className="flex flex-1 gap-4">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="flex flex-1 flex-col gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <span className="text-xs font-medium tracking-widest text-[var(--muted)] uppercase">
                Mistakes
              </span>
              <span className="font-mono text-3xl font-bold text-[var(--foreground)]">
                {mistakes}
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="flex flex-1 flex-col gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <span className="text-xs font-medium tracking-widest text-[var(--muted)] uppercase">
                Time
              </span>
              <span className="font-mono text-3xl font-bold text-[var(--foreground)]">
                {timeMode}
                <span className="text-lg text-[var(--muted)]">s</span>
              </span>
            </motion.div>
          </div>
        </div>
      </div>

      {/* WPM Graph */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
      >
        <span className="mb-4 block text-xs font-medium tracking-widest text-[var(--muted)] uppercase">
          Performance Timeline
        </span>
        <WpmGraph data={wpmTimeline} timeMode={timeMode} />
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.4 }}
        className="flex items-center justify-center gap-4"
      >
        <button
          onClick={onRetry}
          className="flex items-center gap-2 rounded-full bg-[var(--accent)] px-8 py-3 text-sm font-semibold text-black transition-all duration-200 hover:opacity-90"
        >
          <IconRefresh size={16} />
          Try Again
        </button>
      </motion.div>
    </div>
  );
}
