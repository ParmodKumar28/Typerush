"use client";

import { useEffect, useState } from "react";
import { useProfileStore } from "@/store/profileStore";
import { IconEdit, IconCheck } from "@tabler/icons-react";
import ActivityGraph from "@/components/profile/ActivityGraph";

export default function ProfilePage() {
    const { username, history, setUsername, clearHistory } = useProfileStore();
    const [mounted, setMounted] = useState(false);
    
    const [isEditing, setIsEditing] = useState(false);
    const [tempName, setTempName] = useState("");

    // Sync mounted status on client
    useEffect(() => {
        setMounted(true);
        setTempName(useProfileStore.getState().username);
    }, []);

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
        ? (history.reduce((sum, t) => sum + t.accuracy, 0) / history.length).toFixed(1)
        : 0;

    const personalBest = [
        { label: "15 Seconds", value: getBestWpm(15), suffix: "WPM" },
        { label: "30 Seconds", value: getBestWpm(30), suffix: "WPM" },
        { label: "60 Seconds", value: getBestWpm(60), suffix: "WPM" },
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

    // Calculate Current Streak
    const getStreak = () => {
        if (!history.length) return 0;

        const uniqueDays = new Set<string>();
        history.forEach((t) => {
            const d = new Date(t.timestamp);
            const localISO = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
                .toISOString()
                .split("T")[0];
            uniqueDays.add(localISO);
        });

        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayISO = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split("T")[0];
        
        let checkDate = new Date(today);
        let checkDateISO = todayISO;

        // Start streak checking from today or yesterday
        if (!uniqueDays.has(todayISO)) {
            checkDate.setDate(checkDate.getDate() - 1);
            checkDateISO = new Date(checkDate.getTime() - checkDate.getTimezoneOffset() * 60000).toISOString().split("T")[0];
            if (!uniqueDays.has(checkDateISO)) {
                return 0;
            }
        }

        while (uniqueDays.has(checkDateISO)) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
            checkDateISO = new Date(checkDate.getTime() - checkDate.getTimezoneOffset() * 60000).toISOString().split("T")[0];
        }

        return streak;
    };
    const currentStreak = getStreak();

    return (
        <div className="mx-auto flex max-w-6xl w-full min-w-0 flex-col gap-8 md:gap-10 px-4 sm:px-6 py-8 md:py-12 overflow-x-hidden">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between w-full min-w-0">
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <div className="flex h-14 w-14 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[var(--surface)] text-lg sm:text-2xl font-bold uppercase text-[var(--foreground)]">
                        {username.substring(0, 2)}
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                            {isEditing ? (
                                <div className="flex items-center gap-2 w-full">
                                    <input
                                        type="text"
                                        value={tempName}
                                        onChange={(e) => setTempName(e.target.value)}
                                        onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
                                        autoFocus
                                        className="w-full max-w-[180px] sm:max-w-xs rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-lg sm:text-2xl font-bold tracking-tight text-[var(--foreground)] outline-none focus:border-[var(--accent)]"
                                    />
                                    <button
                                        onClick={handleSaveName}
                                        className="rounded-full bg-[var(--accent)] p-1.5 text-black hover:opacity-90 transition-opacity shrink-0"
                                    >
                                        <IconCheck size={18} />
                                    </button>
                                </div>
                            ) : (
                                <div className="group flex items-center gap-2 sm:gap-3 min-w-0">
                                    <h1 className="text-xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[var(--foreground)] truncate">
                                        {username}
                                    </h1>
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className="text-[var(--muted)] transition-all duration-200 hover:text-[var(--accent)] shrink-0"
                                    >
                                        <IconEdit size={18} />
                                    </button>
                                </div>
                            )}
                        </div>
                        <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
                            Typist Profile
                        </p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto min-w-0">
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 sm:px-6 py-3.5 sm:py-4 flex-1 min-w-0">
                        <p className="text-[10px] sm:text-xs tracking-widest text-[var(--muted)] uppercase whitespace-nowrap">
                            Total Tests
                        </p>
                        <p className="mt-1 text-2xl sm:text-3xl font-bold text-[var(--accent)]">
                            {history.length}
                        </p>
                    </div>
                    
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 sm:px-6 py-3.5 sm:py-4 flex-1 min-w-0">
                        <p className="text-[10px] sm:text-xs tracking-widest text-[var(--muted)] uppercase whitespace-nowrap">
                            Current Streak
                        </p>
                        <p className="mt-1 text-2xl sm:text-3xl font-bold text-[var(--accent)]">
                            {currentStreak} <span className="text-xs sm:text-sm font-normal text-[var(--muted)]">Days</span>
                        </p>
                    </div>

                    <button
                        onClick={clearHistory}
                        className="rounded-2xl border border-red-500/20 bg-red-500/5 px-4 sm:px-6 py-3.5 sm:py-4 text-xs font-semibold uppercase tracking-widest text-red-400 transition-all duration-200 hover:border-red-500/40 hover:bg-red-500/10 flex items-center justify-center shrink-0"
                    >
                        <span className="whitespace-nowrap">Clear Record</span>
                    </button>
                </div>
            </div>

            <section className="flex flex-col gap-4 w-full min-w-0">
                <p className="text-xs tracking-widest text-[var(--muted)] uppercase">
                    Typing Journey (Current Year)
                </p>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 w-full min-w-0 overflow-hidden">
                    <ActivityGraph history={history} />
                </div>
            </section>

            <section className="flex flex-col gap-4 w-full min-w-0">
                <p className="text-xs tracking-widest text-[var(--muted)] uppercase">
                    Personal Best
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 w-full min-w-0">
                    {personalBest.map((item) => (
                        <div
                            key={item.label}
                            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 min-w-0"
                        >
                            <p className="text-[10px] sm:text-xs tracking-widest text-[var(--muted)] uppercase">
                                {item.label}
                            </p>
                            <div className="mt-2 sm:mt-4 flex items-end gap-1.5 sm:gap-2">
                                <span className="font-mono text-3xl sm:text-4xl font-bold text-[var(--foreground)]">
                                    {item.value}
                                </span>
                                <span className="mb-0.5 sm:mb-1 text-xs sm:text-sm text-[var(--muted)]">
                                    {item.suffix}
                                </span>
                            </div>
                            <div className="mt-3 sm:mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[var(--background)]">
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
                    <p className="mb-4 sm:mb-6 text-xs tracking-widest text-[var(--muted)] uppercase">
                        Performance (Last 10 Tests)
                    </p>

                    <div className="flex h-48 sm:h-72 items-end gap-2 sm:gap-4">
                        {performanceBars.length > 0 ? (
                            performanceBars.map((bar, index) => (
                                <div key={index} className="group relative flex h-full flex-1 flex-col justify-end">
                                    {/* Tooltip */}
                                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 transition-opacity duration-200 group-hover:opacity-100 pointer-events-none z-20">
                                        <div className="rounded-md bg-[var(--foreground)] px-2 py-1 text-xs font-bold text-[var(--background)] whitespace-nowrap">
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

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 flex flex-col h-full">
                    <p className="mb-4 text-xs tracking-widest text-[var(--muted)] uppercase">
                        Recent Tests
                    </p>

                    {recentTests.length > 0 ? (
                        <div className="overflow-hidden rounded-xl border border-[var(--border)] flex-1">
                            <div className="grid grid-cols-3 border-b border-[var(--border)] px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs tracking-widest text-[var(--muted)] uppercase">
                                <span>Date</span>
                                <span className="text-center">WPM</span>
                                <span className="text-right">Acc</span>
                            </div>

                            {recentTests.map((test, index) => (
                                <div
                                    key={index}
                                    className="grid grid-cols-3 border-b border-[var(--border)] px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm last:border-b-0 items-center"
                                >
                                    <span className="text-[var(--muted)] truncate pr-1 text-xs">{test.date}</span>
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
        </div>
    );
}
