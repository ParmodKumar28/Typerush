"use client";

import { useSettingsStore } from "@/store/settingsStore";
import { playKeyClick } from "@/utils/soundEffects";

export function useTypingSounds() {
  const { soundEnabled, soundVolume, soundPreset } = useSettingsStore();

  const playKey = () => {
    if (!soundEnabled) return;
    playKeyClick(soundPreset, soundVolume, false);
  };

  const playWrong = () => {
    if (!soundEnabled) return;
    playKeyClick(soundPreset, soundVolume, true);
  };

  const playComplete = () => {
    if (!soundEnabled) return;
    // Triumphant double click for test completion
    playKeyClick(soundPreset, soundVolume, false);
    setTimeout(() => playKeyClick(soundPreset, soundVolume * 1.2, false), 80);
  };

  return {
    playKey,
    playWrong,
    playComplete,
  };
}
