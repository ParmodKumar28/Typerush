"use client";

import { useCallback, useEffect, useRef } from "react";
import { useTypingStore } from "@/store/typingStore";
import { useSettingsStore } from "@/store/settingsStore";
import { useTimer } from "./useTimer";

/** Kept in the hidden input so that deleting on a soft keyboard fires an event. */
export const INPUT_SENTINEL = " ";

/**
 * Wires keyboard input to the typing store.
 *
 * Hardware keyboards are read from `keydown` on the window. Soft keyboards report
 * no usable key there, so their text is read from a hidden input instead.
 */
export function useTypingEngine() {
  const handleInput = useTypingStore((state) => state.handleInput);
  const initializeTest = useTypingStore((state) => state.initializeTest);
  const status = useTypingStore((state) => state.status);
  const quickRestart = useSettingsStore((state) => state.quickRestart);

  const inputRef = useRef<HTMLInputElement>(null);

  useTimer();

  // Soft-keyboard text is read as whatever follows the sentinel, so the caret
  // must sit at the end.
  const focusInput = useCallback(() => {
    const input = inputRef.current;
    if (!input) return;
    input.focus({ preventScroll: true });
    input.setSelectionRange(input.value.length, input.value.length);
  }, []);

  useEffect(() => {
    if (status === "idle") focusInput();
  }, [status, focusInput]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      if (
        (quickRestart === "tab" && e.key === "Tab") ||
        (quickRestart === "esc" && e.key === "Escape")
      ) {
        e.preventDefault();
        initializeTest();
        return;
      }

      if (status === "finished") return;
      if (e.key !== "Backspace" && e.key.length !== 1) return;

      // Stops Space from scrolling the page or re-clicking a focused button.
      e.preventDefault();
      handleInput(e.key);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [status, quickRestart, handleInput, initializeTest]);

  const handleSoftInput = useCallback(
    (e: React.FormEvent<HTMLInputElement>) => {
      const value = e.currentTarget.value;

      if (value.length < INPUT_SENTINEL.length) {
        handleInput("Backspace");
      } else {
        for (const char of value.slice(INPUT_SENTINEL.length))
          handleInput(char);
      }
      e.currentTarget.value = INPUT_SENTINEL;
    },
    [handleInput]
  );

  const handleReset = useCallback(() => {
    initializeTest();
    requestAnimationFrame(focusInput);
  }, [initializeTest, focusInput]);

  return { inputRef, focusInput, handleSoftInput, handleReset };
}
