"use client";

import { useTypingStore } from "@/store/typingStore";
import { useSettingsStore } from "@/store/settingsStore";
import { IconPlayerStop } from "@tabler/icons-react";

interface StatItemProps {
  label: string;
  value: string | number;
  highlight?: boolean;
  danger?: boolean;
}

function StatItem({ label, value, highlight, danger }: StatItemProps) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-xs font-medium tracking-widest text-[var(--muted)] uppercase">
        {label}
      </span>
      <span
        className={`font-mono text-3xl font-bold tabular-nums transition-all duration-300 ${
          danger ? "text-wrong" : highlight ? "text-accent" : "text-foreground"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export default function StatsBar() {
  const { wpm, accuracy, timeLeft, mistakes, status, stopTest } =
    useTypingStore();
  const { blindMode } = useSettingsStore();

  const isBlind = status === "running" && blindMode;

  return (
    <div className="flex flex-wrap items-center justify-center gap-4 py-4 sm:gap-6 md:gap-10">
      <StatItem
        label="WPM"
        value={isBlind ? "-" : wpm}
        highlight={!isBlind && wpm > 0}
      />
      <div className="hidden h-8 w-px bg-[var(--border)] sm:block" />
      <StatItem label="Accuracy" value={isBlind ? "-" : `${accuracy}%`} />
      <div className="hidden h-8 w-px bg-[var(--border)] sm:block" />
      <StatItem
        label="Time"
        value={`${timeLeft}s`}
        highlight={status === "running" && timeLeft <= 5}
      />
      <div className="hidden h-8 w-px bg-[var(--border)] sm:block" />
      <StatItem
        label="Mistakes"
        value={isBlind ? "-" : mistakes}
        danger={!isBlind && mistakes > 0}
      />

      {status === "running" && (
        <>
          <div className="hidden h-8 w-px bg-[var(--border)] sm:block" />
          <button
            onClick={stopTest}
            title="Stop Test & View Current Results"
            className="flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3.5 py-1.5 text-xs font-semibold text-red-500 transition-all duration-200 hover:border-red-500/60 hover:bg-red-500/20"
          >
            <IconPlayerStop size={13} /> Stop
          </button>
        </>
      )}
    </div>
  );
}
