"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { useTypingStore } from "@/store/typingStore";
import { useSettingsStore } from "@/store/settingsStore";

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
    const targetX = (containerWidth * 0.5) - charLeft - (charWidth / 2);
    setTranslateX(targetX);
  }, []);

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
      className={`relative w-full cursor-text rounded-3xl transition-all duration-500 ${isRunning
          ? "mt-8 md:mt-12 bg-transparent py-8 px-6 drop-shadow-[0_0_40px_color-mix(in_srgb,var(--accent)_8%,transparent)]"
          : "bg-transparent py-6 px-6"
        } overflow-hidden`}
      onClick={() => window.focus()}
      style={
        isRunning
          ? {
            backgroundImage: "linear-gradient(color-mix(in srgb, var(--accent) 2.5%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--accent) 2.5%, transparent) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }
          : undefined
      }
    >
      {/* Center Laser/Alignment Reticle Target (Only in Running State) */}
      {isRunning && (
        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-0.5 pointer-events-none flex flex-col justify-between items-center z-10 opacity-35">
          <div className="w-1.5 h-1.5 bg-[var(--accent)] dark:shadow-[0_0_8px_var(--accent)] rounded-full -mt-0.5" />
          <div className="h-full border-l border-dashed border-[var(--accent)]/20" />
          <div className="w-1.5 h-1.5 bg-[var(--accent)] dark:shadow-[0_0_8px_var(--accent)] rounded-full -mb-0.5" />
        </div>
      )}

      {/* Reel Viewport / Word Container */}
      <div
        ref={containerRef}
        className={`relative transition-all duration-300 flex items-center ${isRunning
            ? "h-[175px] overflow-hidden"
            : "justify-center min-h-[155px] h-auto overflow-y-auto"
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
          className={`transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] transform-gpu will-change-transform flex items-center ${isRunning
              ? "flex-row gap-x-7 whitespace-nowrap"
              : "flex-wrap gap-x-4 gap-y-4"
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
                className={`relative flex items-center transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${isRunning
                    ? `py-2 ${isCurrentWord
                      ? "opacity-100 scale-[1.07] filter dark:drop-shadow-[0_0_12px_color-mix(in_srgb,var(--accent)_20%,transparent)]"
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
                  const fontClass =
                    fontFamily === "inter"
                      ? "font-sans"
                      : fontFamily === "courier"
                        ? "font-serif"
                        : "font-mono";

                  const renderCaretElement = () => {
                    if (caretStyle === "off" || status === "finished") return null;

                    const transitionClass = smoothCaret ? "transition-all duration-150" : "";
                    const animClass = !smoothCaret ? "animate-pulse" : "";

                    if (caretStyle === "block") {
                      return (
                        <span className={`absolute inset-0 bg-[color-mix(in_srgb,var(--accent)_30%,transparent)] border-b-2 border-[var(--accent)] rounded-sm ${transitionClass} ${animClass}`} />
                      );
                    }
                    if (caretStyle === "underline") {
                      return (
                        <span className={`absolute inset-x-0 -bottom-1 h-[4px] bg-[var(--accent)] dark:shadow-[0_0_10px_var(--accent)] rounded-full ${transitionClass} ${animClass}`} />
                      );
                    }
                    // "line"
                    return (
                      <span className={`absolute top-0 -left-1 h-full w-1 rounded-full bg-[var(--accent)] dark:shadow-[0_0_10px_var(--accent)] ${transitionClass} ${animClass}`} />
                    );
                  };

                  return (
                    <span
                      key={charIndex}
                      ref={isCurrentChar ? activeCharRef : null}
                      className={`relative ${fontClass} font-bold leading-none tracking-wide transition-all duration-200 ${isRunning
                          ? "text-[2rem] sm:text-4xl md:text-[3.6rem] lg:text-7xl"
                          : "text-lg sm:text-xl md:text-[1.75rem]"
                        } ${charState.status === "correct"
                          ? "text-[var(--correct)] dark:drop-shadow-[0_0_8px_color-mix(in_srgb,var(--correct)_60%,transparent)]"
                          : charState.status === "wrong"
                            ? "text-[var(--wrong)] bg-[color-mix(in_srgb,var(--wrong)_10%,transparent)] px-0.5 rounded shadow-[inset_0_0_5px_color-mix(in_srgb,var(--wrong)_20%,transparent)]"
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
                      className="relative inline-block w-2 h-8"
                    >
                      <span className="absolute top-0 -left-1 h-full w-1 rounded-full bg-[var(--accent)] dark:shadow-[0_0_10px_var(--accent)] animate-pulse" />
                    </span>
                  )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Decorative Scanline & Noise overlay */}
      {isRunning && (
        <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.35)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%]" />
      )}

      {/* Hint footer when idle */}
      {status === "idle" && (
        <p className="mt-6 text-center text-xs tracking-widest text-[var(--muted)] animate-pulse uppercase font-mono">
          [ Awaiting input — Type to begin ]
        </p>
      )}
    </div>
  );
}
