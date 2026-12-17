"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { useTypingStore } from "@/store/typingStore";
import { useSettingsStore, FontFamily } from "@/store/settingsStore";

const FONT_CLASSES: Record<FontFamily, string> = {
  jetbrains: "font-mono",
  inter: "font-sans",
  roboto: "font-roboto",
  courier: "font-courier",
};

export default function WordDisplay() {
  const { words, currentWordIndex, currentCharIndex, status } =
    useTypingStore();
  const { caretStyle, smoothCaret, fontFamily } = useSettingsStore();

  const containerRef = useRef<HTMLDivElement>(null);
  const activeCharRef = useRef<HTMLSpanElement>(null);
  const reelRef = useRef<HTMLDivElement>(null);
  const [translateX, setTranslateX] = useState(0);
  const prevStatusRef = useRef(status);

  // Measure and center the active character at the reticle
  const measureAndCenter = useCallback(() => {
    if (!activeCharRef.current || !containerRef.current) return;
    const container = containerRef.current;
    const activeChar = activeCharRef.current;

    // Calculate true offsetLeft relative to the reel container
    let charLeft = activeChar.offsetLeft;
    let parent = activeChar.offsetParent as HTMLElement;
    while (parent && parent !== container && container.contains(parent)) {
      charLeft += parent.offsetLeft;
      parent = parent.offsetParent as HTMLElement;
    }

    const charWidth = activeChar.clientWidth;
    const containerWidth = container.clientWidth;

    // Keep active character exactly at 50% center
    const targetX = containerWidth * 0.5 - charLeft - charWidth / 2;
    setTranslateX(targetX);
  }, []);

  // Keep the reel centred when the viewport resizes or a phone rotates.
  useEffect(() => {
    const container = containerRef.current;
    if (status !== "running" || !container) return;

    const observer = new ResizeObserver(measureAndCenter);
    observer.observe(container);
    return () => observer.disconnect();
  }, [status, measureAndCenter]);

  // Center active character when running
  useEffect(() => {
    if (status === "running") {
      const justStarted = prevStatusRef.current !== "running";
      prevStatusRef.current = status;

      if (justStarted) {
        // Layout just switched from flex-wrap to whitespace-nowrap.
        // The browser hasn't reflowed yet, so offsetLeft values are stale.
        // Disable transition temporarily so the first position snaps instantly,
        // then wait for reflow via double-rAF before measuring.
        if (reelRef.current) {
          reelRef.current.style.transition = "none";
        }

        const id = requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            measureAndCenter();
            // Re-enable smooth transitions after the snap
            if (reelRef.current) {
              // Force a reflow so the browser applies the snap position first
              reelRef.current.getBoundingClientRect();
              reelRef.current.style.transition = "";
            }
          });
        });
        return () => cancelAnimationFrame(id);
      } else {
        measureAndCenter();
      }
    } else {
      prevStatusRef.current = status;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTranslateX(0);
    }
  }, [currentWordIndex, currentCharIndex, words, status, measureAndCenter]);

  const isRunning = status === "running";

  return (
    <div
      className={`relative w-full cursor-text rounded-3xl transition-all duration-500 ${
        isRunning
          ? "mt-8 bg-transparent px-6 py-8 drop-shadow-[0_0_40px_color-mix(in_srgb,var(--accent)_8%,transparent)] md:mt-12"
          : "bg-transparent px-6 py-6"
      } overflow-hidden`}
      style={
        isRunning
          ? {
              backgroundImage:
                "linear-gradient(color-mix(in srgb, var(--accent) 2.5%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--accent) 2.5%, transparent) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }
          : undefined
      }
    >
      {/* Center Laser/Alignment Reticle Target (Only in Running State) */}
      {isRunning && (
        <div className="pointer-events-none absolute inset-y-0 left-1/2 z-10 flex w-0.5 -translate-x-1/2 flex-col items-center justify-between opacity-35">
          <div className="-mt-0.5 h-1.5 w-1.5 rounded-full bg-[var(--accent)] dark:shadow-[0_0_8px_var(--accent)]" />
          <div className="h-full border-l border-dashed border-[var(--accent)]/20" />
          <div className="-mb-0.5 h-1.5 w-1.5 rounded-full bg-[var(--accent)] dark:shadow-[0_0_8px_var(--accent)]" />
        </div>
      )}

      {/* Reel Viewport / Word Container */}
      <div
        ref={containerRef}
        className={`relative flex items-center transition-all duration-300 ${
          isRunning
            ? "h-[175px] overflow-hidden"
            : "max-h-[132px] justify-center overflow-hidden [mask-image:linear-gradient(to_bottom,black_60%,transparent)] px-1 sm:max-h-[156px]"
        }`}
        style={
          isRunning
            ? {
                maskImage:
                  "linear-gradient(to right, transparent 0%, black 20%, black 80%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0%, black 20%, black 80%, transparent 100%)",
              }
            : undefined
        }
      >
        {/* Words Reel / Paragraph */}
        <div
          ref={reelRef}
          className={`flex transform-gpu items-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
            isRunning
              ? "flex-row gap-x-7 whitespace-nowrap"
              : "flex-wrap justify-center gap-x-4 gap-y-4 self-start py-1"
          }`}
          style={
            isRunning
              ? {
                  transform: `translateX(${translateX}px)`,
                }
              : undefined
          }
        >
          {words.map((wordState, wordIndex) => {
            const isCurrentWord = wordIndex === currentWordIndex;
            const isPastWord = wordIndex < currentWordIndex;

            return (
              <div
                key={wordIndex}
                className={`relative flex items-center transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isRunning
                    ? `py-2 ${
                        isCurrentWord
                          ? "scale-[1.07] opacity-100 filter dark:drop-shadow-[0_0_12px_color-mix(in_srgb,var(--accent)_20%,transparent)]"
                          : isPastWord
                            ? "opacity-25"
                            : "opacity-45"
                      }`
                    : ""
                }`}
              >
                {wordState.chars.map((charState, charIndex) => {
                  const isCurrentChar =
                    isCurrentWord && charIndex === currentCharIndex;
                  const renderCaretElement = () => {
                    if (caretStyle === "off" || status === "finished")
                      return null;

                    const transitionClass = smoothCaret
                      ? "transition-all duration-150"
                      : "";
                    const animClass = !smoothCaret ? "animate-pulse" : "";

                    if (caretStyle === "block") {
                      return (
                        <span
                          className={`absolute inset-0 rounded-sm border-b-2 border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_30%,transparent)] ${transitionClass} ${animClass}`}
                        />
                      );
                    }
                    if (caretStyle === "underline") {
                      return (
                        <span
                          className={`absolute inset-x-0 -bottom-1 h-[4px] rounded-full bg-[var(--accent)] dark:shadow-[0_0_10px_var(--accent)] ${transitionClass} ${animClass}`}
                        />
                      );
                    }
                    // "line"
                    return (
                      <span
                        className={`absolute top-0 -left-1 h-full w-1 rounded-full bg-[var(--accent)] dark:shadow-[0_0_10px_var(--accent)] ${transitionClass} ${animClass}`}
                      />
                    );
                  };

                  return (
                    <span
                      key={charIndex}
                      ref={isCurrentChar ? activeCharRef : null}
                      className={`relative ${FONT_CLASSES[fontFamily]} leading-none font-bold tracking-wide transition-all duration-200 ${
                        isRunning
                          ? "text-[2rem] sm:text-4xl md:text-[3.6rem] lg:text-7xl"
                          : "text-lg sm:text-xl md:text-[1.75rem]"
                      } ${
                        charState.status === "correct"
                          ? "text-[var(--correct)] dark:drop-shadow-[0_0_8px_color-mix(in_srgb,var(--correct)_60%,transparent)]"
                          : charState.status === "wrong"
                            ? "rounded bg-[color-mix(in_srgb,var(--wrong)_10%,transparent)] px-0.5 text-[var(--wrong)] shadow-[inset_0_0_5px_color-mix(in_srgb,var(--wrong)_20%,transparent)]"
                            : isPastWord
                              ? "text-[var(--wrong)]"
                              : isCurrentWord && charIndex < currentCharIndex
                                ? "text-[var(--correct)]"
                                : "text-[var(--pending)]"
                      }`}
                    >
                      {/* Dynamic Custom Caret */}
                      {isCurrentChar && renderCaretElement()}
                      {charState.char}
                    </span>
                  );
                })}

                {/* Cursor space block at end of current word */}
                {isCurrentWord &&
                  currentCharIndex === wordState.chars.length &&
                  status !== "finished" &&
                  caretStyle !== "off" && (
                    <span
                      ref={activeCharRef}
                      className="relative inline-block h-8 w-2"
                    >
                      <span className="absolute top-0 -left-1 h-full w-1 animate-pulse rounded-full bg-[var(--accent)] dark:shadow-[0_0_10px_var(--accent)]" />
                    </span>
                  )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Decorative Scanline & Noise overlay */}
      {isRunning && (
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.35)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%] opacity-[0.03]" />
      )}

      {/* Hint footer when idle */}
      {status === "idle" && (
        <p className="mt-6 animate-pulse text-center font-mono text-xs tracking-widest text-[var(--muted)] uppercase">
          [ Awaiting input — Type to begin ]
        </p>
      )}
    </div>
  );
}
