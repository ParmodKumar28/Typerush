import { create } from "zustand";
import { persist } from "zustand/middleware";

export type SoundPreset = "mechanical" | "typewriter" | "soft";
export type CaretStyle = "line" | "block" | "underline" | "off";
export type FontFamily = "jetbrains" | "inter" | "roboto" | "courier";
export type QuickRestart = "tab" | "esc" | "off";

export interface SettingsConfig {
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
}

interface SettingsState extends SettingsConfig {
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

  updateSettings: (settings: Partial<SettingsConfig>) => void;
  resetSettings: () => void;
}

const defaultSettings: SettingsConfig = {
  soundEnabled: true,
  soundVolume: 0.5,
  soundPreset: "mechanical",

  caretStyle: "line",
  smoothCaret: true,
  fontFamily: "jetbrains",

  quickRestart: "tab",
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

      updateSettings: (newSettings) =>
        set((state) => ({ ...state, ...newSettings })),
      resetSettings: () => set({ ...defaultSettings }),
    }),
    {
      name: "typerush-settings",
    }
  )
);
