"use client";

import { useEffect, useCallback, useRef } from "react";
import { useTypingStore } from "@/store/typingStore";
import { useSettingsStore } from "@/store/settingsStore";
import { useTimer } from "./useTimer";
import { useTypingSounds } from "./useTypingSounds";

export function useTypingEngine() {
  const handleInput = useTypingStore((state) => state.handleInput);
  const resetTest = useTypingStore((state) => state.resetTest);
  const status = useTypingStore((state) => state.status);
  const lastInputStatus = useTypingStore((state) => state.lastInputStatus);
  const { quickRestart } = useSettingsStore();

  const inputRef = useRef<HTMLInputElement>(null);
  const prevStatusRef = useRef(status);
  const prevInputStatusRef = useRef(lastInputStatus);

  const { playKey, playWrong, playComplete } = useTypingSounds();

  useTimer();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (status === "idle") {
      inputRef.current?.focus();
    }
  }, [status]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      // Handle Quick Restart hotkey
      if (
        (quickRestart === "tab" && e.key === "Tab") ||
        (quickRestart === "esc" && e.key === "Escape")
      ) {
        e.preventDefault();
        resetTest();
        return;
      }

      const ignoredKeys = [
        "Shift",
        "Alt",
        "Control",
        "Meta",
        "CapsLock",
        "Tab",
        "Escape",
      ];
      if (ignoredKeys.includes(e.key)) return;

      handleInput(e.key);
    },
    [handleInput, resetTest, quickRestart]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (prevStatusRef.current !== "finished" && status === "finished") {
      playComplete();
    }

    prevStatusRef.current = status;
  }, [status, playComplete]);

  const handleReset = useCallback(() => {
    resetTest();
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }, [resetTest]);

  return { inputRef, handleReset };
}
