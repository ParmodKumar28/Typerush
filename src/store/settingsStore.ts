import { create } from "zustand";
import { persist } from "zustand/middleware";

export type SoundPreset = "mechanical" | "typewriter" | "soft";
export type CaretStyle = "line" | "block" | "underline" | "off";
export type FontFamily = "jetbrains" | "inter" | "roboto" | "courier";
export type QuickRestart = "tab" | "esc" | "off";

interface SettingsState {
  // Audio
  soundEnabled: boolean;
  soundVolume: number;
  soundPreset: SoundPreset;

  // Appearance
  caretStyle: CaretStyle;
  smoothCaret: boolean;
  fontFamily: FontFamily;

  // Behavior
  quickRestart: QuickRestart;
  blindMode: boolean;
  strictMode: boolean;

  // Actions
  setSoundEnabled: (enabled: boolean) => void;
  setSoundVolume: (volume: number) => void;
  setSoundPreset: (preset: SoundPreset) => void;

  setCaretStyle: (style: CaretStyle) => void;
  setSmoothCaret: (smooth: boolean) => void;
  setFontFamily: (font: FontFamily) => void;

  setQuickRestart: (key: QuickRestart) => void;
  setBlindMode: (blind: boolean) => void;
  setStrictMode: (strict: boolean) => void;

  resetSettings: () => void;
}

const defaultSettings = {
  soundEnabled: true,
  soundVolume: 0.5,
  soundPreset: "mechanical" as SoundPreset,

  caretStyle: "line" as CaretStyle,
  smoothCaret: true,
  fontFamily: "jetbrains" as FontFamily,

  quickRestart: "tab" as QuickRestart,
  blindMode: false,
  strictMode: false,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaultSettings,

      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setSoundVolume: (soundVolume) => set({ soundVolume }),
      setSoundPreset: (soundPreset) => set({ soundPreset }),

      setCaretStyle: (caretStyle) => set({ caretStyle }),
      setSmoothCaret: (smoothCaret) => set({ smoothCaret }),
      setFontFamily: (fontFamily) => set({ fontFamily }),

      setQuickRestart: (quickRestart) => set({ quickRestart }),
      setBlindMode: (blindMode) => set({ blindMode }),
      setStrictMode: (strictMode) => set({ strictMode }),

      resetSettings: () => set({ ...defaultSettings }),
    }),
    {
      name: "typerush-settings",
    }
  )
);
