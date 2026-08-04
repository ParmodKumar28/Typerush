"use client";

import { useRef, useEffect, useState } from "react";
import { useTypingStore } from "@/store/typingStore";
import { useSettingsStore } from "@/store/settingsStore";

export default function WordDisplay() {
  const { words, currentWordIndex, currentCharIndex, status } =
    useTypingStore();
  const { caretStyle, smoothCaret, fontFamily } = useSettingsStore();

  const containerRef = useRef<HTMLDivElement>(null);
  const activeCharRef = useRef<HTMLSpanElement>(null);
  const [translateX, setTranslateX] = useState(0);

  // Smoothly center the active character in the viewport when running
  useEffect(() => {
    if (status === "running" && activeCharRef.current && containerRef.current) {
      const container = containerRef.current;
      const activeChar = activeCharRef.current;
      
      // Calculate true offsetLeft relative to the sliding container
      let charLeft = activeChar.offsetLeft;
      let parent = activeChar.offsetParent as HTMLElement;
      while (parent && parent !== container && container.contains(parent)) {
        charLeft += parent.offsetLeft;
        parent = parent.offsetParent as HTMLElement;
      }

      const charWidth = activeChar.clientWidth;
      const containerWidth = container.clientWidth;
      
      // Target alignment: keep active character exactly at 50% (center of the screen)
      const targetX = (containerWidth * 0.5) - charLeft - (charWidth / 2);
      
      setTranslateX(targetX);
    } else {
      setTranslateX(0);
    }
  }, [currentWordIndex, currentCharIndex, words, status]);

  const isRunning = status === "running";

  return (
    <div
      className={`relative w-full cursor-text rounded-2xl border transition-all duration-500 ${
        isRunning 
          ? "border-[color-mix(in_srgb,var(--accent)_15%,var(--border))] dark:border-transparent bg-[var(--surface)] p-10 shadow-[0_15px_50px_rgba(0,0,0,0.02)] dark:shadow-[0_0_50px_color-mix(in_srgb,var(--accent)_8%,transparent),inset_0_0_30px_color-mix(in_srgb,var(--accent)_4%,transparent)]" 
          : "border-[var(--border)] bg-[var(--surface)] p-8"
      } overflow-hidden`}
      onClick={() => window.focus()}
      style={
        isRunning
          ? {
              backgroundImage: "linear-gradient(color-mix(in srgb, var(--accent) 3%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--accent) 3%, transparent) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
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
        className={`relative transition-all duration-300 ${
          isRunning 
            ? "h-[120px] mt-6 flex items-center overflow-hidden" 
            : "min-h-[140px] h-auto overflow-y-auto"
        }`}
        style={
          isRunning
            ? {
                maskImage:
                  "linear-gradient(to right, transparent 0%, black 25%, black 75%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0%, black 25%, black 75%, transparent 100%)",
              }
            : undefined
        }
      >
        {/* Words Reel / Paragraph */}
        <div
          className={`transition-transform duration-250 ease-[cubic-bezier(0.1,0.85,0.25,1)] will-change-transform ${
            isRunning 
              ? "flex flex-row items-center gap-x-6 whitespace-nowrap" 
              : "flex flex-wrap gap-x-3 gap-y-4"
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
                className={`relative flex items-center transition-all duration-200 ${
                  isRunning
                    ? `py-2 ${
                        isCurrentWord 
                          ? "opacity-100 scale-[1.08] filter dark:drop-shadow-[0_0_10px_color-mix(in_srgb,var(--accent)_15%,transparent)]" 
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
                      className={`relative ${fontClass} font-bold leading-none tracking-wide transition-all duration-150 ${
                        isRunning 
                          ? "text-4xl md:text-5xl" 
                          : "text-xl"
                      } ${
                        charState.status === "correct"
                          ? "text-[var(--correct)] dark:drop-shadow-[0_0_8px_color-mix(in_srgb,var(--correct)_60%,transparent)]"
                          : charState.status === "wrong"
                            ? "text-[var(--wrong)] bg-[color-mix(in_srgb,var(--wrong)_10%,transparent)] px-0.5 rounded shadow-[inset_0_0_4px_color-mix(in_srgb,var(--wrong)_20%,transparent)]"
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
