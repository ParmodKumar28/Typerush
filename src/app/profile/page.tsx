"use client";

import { useState } from "react";
import { useProfileStore } from "@/store/profileStore";
import { IconEdit, IconCheck } from "@tabler/icons-react";
import ActivityGraph from "@/components/profile/ActivityGraph";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { useHydrated } from "@/hooks/useHydrated";
import { TestResult } from "@/types";
import { toLocalDateKey } from "@/utils/date";

/** Consecutive days with at least one test, counting back from today or yesterday. */
function getStreak(history: TestResult[]): number {
  const days = new Set(
    history.map((t) => toLocalDateKey(new Date(t.timestamp)))
  );
  const date = new Date();

  // A streak is still alive if the last test was yesterday.
  if (!days.has(toLocalDateKey(date))) date.setDate(date.getDate() - 1);

  let streak = 0;
  while (days.has(toLocalDateKey(date))) {
    streak++;
    date.setDate(date.getDate() - 1);
  }
  return streak;
}

export default function ProfilePage() {
  const { username, history, setUsername, clearHistory } = useProfileStore();
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(username);
  const [showClearModal, setShowClearModal] = useState(false);
  const hydrated = useHydrated();

  const handleSaveName = () => {
    if (tempName.trim()) {
      setUsername(tempName.trim());
    } else {
      setTempName(username); // Revert if empty
    }
    setIsEditing(false);
  };

  // Calculate Stats
  const getBestWpm = (time: number) => {
    const tests = history.filter((t) => t.timeMode === time);
    if (!tests.length) return 0;
    return Math.max(...tests.map((t) => t.wpm));
  };

  const avgAccuracy = history.length
    ? (
        history.reduce((sum, t) => sum + t.accuracy, 0) / history.length
      ).toFixed(1)
    : 0;

  const personalBest = [
    { label: "15 Seconds", value: getBestWpm(15), suffix: "WPM" },
    { label: "30 Seconds", value: getBestWpm(30), suffix: "WPM" },
    { label: "60 Seconds", value: getBestWpm(60), suffix: "WPM" },
    { label: "120 Seconds", value: getBestWpm(120), suffix: "WPM" },
    { label: "Avg Accuracy", value: avgAccuracy, suffix: "%" },
  ];

  const recentTests = history.slice(0, 5).map((t) => ({
    date: new Date(t.timestamp).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    wpm: t.wpm,
    accuracy: t.accuracy,
  }));

  // Performance bars (last 10 tests, oldest to newest)
  const last10 = history.slice(0, 10).reverse();
  const maxWpm = Math.max(...last10.map((t) => t.wpm), 100); // Scale relative to max WPM (minimum 100)
  const performanceBars = last10.map((t) => ({
    height: Math.max((t.wpm / maxWpm) * 100, 5), // Min 5% height for visibility
    wpm: t.wpm,
  }));

  const currentStreak = getStreak(history);

  if (!hydrated) return null;

  return (
    <div className="mx-auto flex w-full max-w-6xl min-w-0 flex-col gap-8 overflow-x-hidden px-4 py-8 sm:px-6 md:gap-10 md:py-12">
      <div className="flex w-full min-w-0 flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[var(--surface)] text-lg font-bold text-[var(--foreground)] uppercase sm:h-20 sm:w-20 sm:text-2xl">
            {username.substring(0, 2)}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              {isEditing ? (
                <div className="flex w-full items-center gap-2">
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
                    autoFocus
                    className="w-full max-w-[180px] rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-lg font-bold tracking-tight text-[var(--foreground)] outline-none focus:border-[var(--accent)] sm:max-w-xs sm:text-2xl"
                  />
                  <button
                    onClick={handleSaveName}
                    aria-label="Save name"
                    className="shrink-0 rounded-full bg-[var(--accent)] p-1.5 text-black transition-opacity hover:opacity-90"
                  >
                    <IconCheck size={18} />
                  </button>
                </div>
              ) : (
                <div className="group flex min-w-0 items-center gap-2 sm:gap-3">
                  <h1 className="truncate text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl md:text-4xl">
                    {username}
                  </h1>
                  <button
                    onClick={() => {
                      setTempName(username);
                      setIsEditing(true);
                    }}
                    aria-label="Edit name"
                    className="shrink-0 text-[var(--muted)] transition-all duration-200 hover:text-[var(--accent)]"
                  >
                    <IconEdit size={18} />
                  </button>
                </div>
              )}
            </div>
            <p className="mt-0.5 text-xs text-[var(--muted)] sm:text-sm">
              Typist Profile
            </p>
          </div>
        </div>

        <div className="flex w-full min-w-0 flex-col items-stretch gap-3 sm:flex-row sm:items-center lg:w-auto">
          <div className="min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 sm:px-6 sm:py-4">
            <p className="text-[10px] tracking-widest whitespace-nowrap text-[var(--muted)] uppercase sm:text-xs">
              Total Tests
            </p>
            <p className="mt-1 text-2xl font-bold text-[var(--accent)] sm:text-3xl">
              {history.length}
            </p>
          </div>

          <div className="min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 sm:px-6 sm:py-4">
            <p className="text-[10px] tracking-widest whitespace-nowrap text-[var(--muted)] uppercase sm:text-xs">
              Current Streak
            </p>
            <p className="mt-1 text-2xl font-bold text-[var(--accent)] sm:text-3xl">
              {currentStreak}{" "}
              <span className="text-xs font-normal text-[var(--muted)] sm:text-sm">
                Days
              </span>
            </p>
          </div>

          <button
            onClick={() => setShowClearModal(true)}
            disabled={!history.length}
            className="flex shrink-0 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3.5 text-xs font-semibold tracking-widest text-red-400 uppercase transition-all duration-200 hover:border-red-500/40 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40 sm:px-6 sm:py-4"
          >
            <span className="whitespace-nowrap">Clear Record</span>
          </button>
        </div>
      </div>

      <section className="flex w-full min-w-0 flex-col gap-4">
        <p className="text-xs tracking-widest text-[var(--muted)] uppercase">
          Typing Journey (Current Year)
        </p>
        <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <ActivityGraph history={history} />
        </div>
      </section>

      <section className="flex w-full min-w-0 flex-col gap-4">
        <p className="text-xs tracking-widest text-[var(--muted)] uppercase">
          Personal Best
        </p>

        <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5">
          {personalBest.map((item) => (
            <div
              key={item.label}
              className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5"
            >
              <p className="text-[10px] tracking-widest text-[var(--muted)] uppercase sm:text-xs">
                {item.label}
              </p>
              <div className="mt-2 flex items-end gap-1.5 sm:mt-4 sm:gap-2">
                <span className="font-mono text-3xl font-bold text-[var(--foreground)] sm:text-4xl">
                  {item.value}
                </span>
                <span className="mb-0.5 text-xs text-[var(--muted)] sm:mb-1 sm:text-sm">
                  {item.suffix}
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--background)] sm:mt-4">
                <div
                  className="h-full rounded-full bg-[var(--accent)]"
                  style={{ width: `${Math.min(Number(item.value), 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_0.9fr]">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <p className="mb-4 text-xs tracking-widest text-[var(--muted)] uppercase sm:mb-6">
            Performance (Last 10 Tests)
          </p>

          <div className="flex h-48 items-end gap-2 sm:h-72 sm:gap-4">
            {performanceBars.length > 0 ? (
              performanceBars.map((bar, index) => (
                <div
                  key={index}
                  className="group relative flex h-full flex-1 flex-col justify-end"
                >
                  {/* Tooltip */}
                  <div className="pointer-events-none absolute -top-10 left-1/2 z-20 -translate-x-1/2 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <div className="rounded-md bg-[var(--foreground)] px-2 py-1 text-xs font-bold whitespace-nowrap text-[var(--background)]">
                      {bar.wpm} WPM
                    </div>
                  </div>
                  <div
                    className={`w-full rounded-t-md transition-all duration-300 ${
                      index === performanceBars.length - 1
                        ? "bg-[var(--accent)]"
                        : "bg-[var(--foreground)]/30 hover:bg-[var(--foreground)]/50"
                    }`}
                    style={{ height: `${bar.height}%` }}
                  />
                </div>
              ))
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm text-[var(--muted)]">
                No test data yet. Play a round to see your performance!
              </div>
            )}
          </div>
        </div>

        <div className="flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <p className="mb-4 text-xs tracking-widest text-[var(--muted)] uppercase">
            Recent Tests
          </p>

          {recentTests.length > 0 ? (
            <div className="flex-1 overflow-hidden rounded-xl border border-[var(--border)]">
              <div className="grid grid-cols-3 border-b border-[var(--border)] px-3 py-2.5 text-[10px] tracking-widest text-[var(--muted)] uppercase sm:px-4 sm:py-3 sm:text-xs">
                <span>Date</span>
                <span className="text-center">WPM</span>
                <span className="text-right">Acc</span>
              </div>

              {recentTests.map((test, index) => (
                <div
                  key={index}
                  className="grid grid-cols-3 items-center border-b border-[var(--border)] px-3 py-2.5 text-xs last:border-b-0 sm:px-4 sm:py-3 sm:text-sm"
                >
                  <span className="truncate pr-1 text-xs text-[var(--muted)]">
                    {test.date}
                  </span>
                  <span className="text-center font-mono font-semibold text-[var(--accent)]">
                    {test.wpm}
                  </span>
                  <span className="text-right font-mono text-[var(--foreground)]">
                    {test.accuracy}%
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[var(--border)] p-6 text-center text-sm text-[var(--muted)]">
              Your recent tests will appear here.
            </div>
          )}
        </div>
      </section>

      {showClearModal && (
        <ConfirmDialog
          title="Clear all test records?"
          message="This permanently deletes your test history, stats and streak. Export a backup from Settings first if you want to keep it."
          confirmLabel="Delete history"
          onCancel={() => setShowClearModal(false)}
          onConfirm={() => {
            clearHistory();
            setShowClearModal(false);
          }}
        />
      )}
    </div>
  );
}
