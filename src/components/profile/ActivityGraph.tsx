import { TestResult } from "@/types";
import { useEffect, useRef } from "react";

interface Props {
    history: TestResult[];
}

// Generates an array of all days for the current calendar year (padded to start on Sunday)
const generateDateGrid = () => {
    const grid = [];
    const currentYear = new Date().getFullYear();
    const startDate = new Date(currentYear, 0, 1);
    const endDate = new Date(currentYear, 11, 31);

    // Pad start date back to the nearest Sunday (0) for clean week columns
    while (startDate.getDay() !== 0) {
        startDate.setDate(startDate.getDate() - 1);
    }

    // Pad end date forward to the nearest Saturday (6)
    while (endDate.getDay() !== 6) {
        endDate.setDate(endDate.getDate() + 1);
    }

    const current = new Date(startDate);
    while (current <= endDate) {
        const localISO = new Date(current.getTime() - current.getTimezoneOffset() * 60000)
            .toISOString()
            .split("T")[0];
        grid.push(localISO);
        current.setDate(current.getDate() + 1);
    }
    return grid;
};

export default function ActivityGraph({ history }: Props) {
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to the right (current month) on mount
    useEffect(() => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollLeft = scrollContainerRef.current.scrollWidth;
        }
    }, []);

    const gridDates = generateDateGrid();

    // Map history to YYYY-MM-DD counts
    const activityMap: Record<string, number> = {};
    history.forEach((t) => {
        const d = new Date(t.timestamp);
        d.setHours(0, 0, 0, 0);
        const dateStr = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
            .toISOString()
            .split("T")[0];
        activityMap[dateStr] = (activityMap[dateStr] || 0) + 1;
    });

    const maxTests = Math.max(...Object.values(activityMap), 1);

    // Group dates by week (columns)
    const weeks = [];
    for (let i = 0; i < gridDates.length; i += 7) {
        weeks.push(gridDates.slice(i, i + 7));
    }

    // Generate month labels for the current year
    const monthLabels: { label: string; index: number }[] = [];
    const currentYearStr = new Date().getFullYear().toString();

    weeks.forEach((week, index) => {
        // Look at a day in the week that belongs to the current year
        const currentYearDay = week.find((dateStr) => dateStr.startsWith(currentYearStr));
        if (!currentYearDay) return;

        const [year, monthStr] = currentYearDay.split("-");
        const monthIndex = Number(monthStr) - 1;
        const monthName = new Date(Number(year), monthIndex, 1).toLocaleDateString(undefined, { month: "short" });

        if (monthLabels.length === 0) {
            monthLabels.push({ label: monthName, index });
        } else {
            const prevLabel = monthLabels[monthLabels.length - 1];
            if (prevLabel.label !== monthName) {
                monthLabels.push({ label: monthName, index });
            }
        }
    });

    return (
        <div className="flex flex-col gap-4 w-full min-w-0 max-w-full overflow-hidden">
            <div 
                ref={scrollContainerRef}
                className="flex flex-col gap-2 overflow-x-auto w-full max-w-full min-w-0 pt-8 -mt-2 pb-2 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-[var(--border)]"
            >
                {/* Month Labels Row */}
                <div className="relative h-4 text-xs text-[var(--muted)]" style={{ width: `${weeks.length * 22}px` }}>
                    {monthLabels.map((m, i) => (
                        <div key={i} className="absolute" style={{ left: `${m.index * 22}px` }}>
                            {m.label}
                        </div>
                    ))}
                </div>

                {/* Grid Row */}
                <div className="flex items-center gap-2">
                    {weeks.map((week, wIndex) => (
                        <div key={wIndex} className="flex flex-col gap-1.5">
                            {week.map((dateStr) => {
                                // Hide padding days from previous/next year
                                if (!dateStr.startsWith(currentYearStr)) {
                                    return <div key={dateStr} className="h-[14px] w-[14px] opacity-0 pointer-events-none" />;
                                }

                                const count = activityMap[dateStr] || 0;

                                // Calculate opacity logic based on maxTests
                                let intensityClass = "bg-[var(--surface)] border border-[var(--border)]";
                                let opacityStyle = {};

                                if (count > 0) {
                                    const ratio = count / maxTests;
                                    const opacity = Math.max(0.3, ratio);
                                    intensityClass = "bg-[var(--accent)]";
                                    opacityStyle = { opacity };
                                }

                                const [year, month, day] = dateStr.split("-").map(Number);
                                const displayDate = new Date(year, month - 1, day).toLocaleDateString(undefined, {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                });

                                // Smart positioning for tooltips on the edges (first 3 and last 3 columns)
                                const tooltipPosClass = 
                                    wIndex < 3 
                                        ? "left-0" 
                                        : wIndex > weeks.length - 4 
                                            ? "right-0" 
                                            : "left-1/2 -translate-x-1/2";

                                return (
                                    <div
                                        key={dateStr}
                                        className={`group relative h-[14px] w-[14px] rounded-[3px] transition-all duration-200 hover:scale-125 hover:z-50 ${intensityClass}`}
                                        style={opacityStyle}
                                    >
                                        <div className={`pointer-events-none absolute bottom-full ${tooltipPosClass} z-50 mb-2 whitespace-nowrap rounded-md bg-[var(--foreground)] px-2 py-1 text-xs font-bold text-[var(--background)] opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100`}>
                                            {count} {count === 1 ? "test" : "tests"} on {displayDate}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex items-center justify-end gap-2 text-xs text-[var(--muted)]">
                <span>Less</span>
                <div className="flex gap-1">
                    <div className="h-[14px] w-[14px] rounded-[3px] border border-[var(--border)] bg-[var(--surface)]" />
                    <div className="h-[14px] w-[14px] rounded-[3px] bg-[var(--accent)] opacity-30" />
                    <div className="h-[14px] w-[14px] rounded-[3px] bg-[var(--accent)] opacity-60" />
                    <div className="h-[14px] w-[14px] rounded-[3px] bg-[var(--accent)] opacity-80" />
                    <div className="h-[14px] w-[14px] rounded-[3px] bg-[var(--accent)] opacity-100" />
                </div>
                <span>More</span>
            </div>
        </div>
    );
}
