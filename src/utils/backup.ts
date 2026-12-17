import { SettingsConfig } from "@/store/settingsStore";
import { TestResult } from "@/types";

export interface Backup {
  settings: Partial<SettingsConfig>;
  theme?: string;
  username?: string;
  history?: TestResult[];
}

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const oneOf =
  (...options: unknown[]) =>
  (value: unknown) =>
    options.includes(value);

const isBoolean = (value: unknown) => typeof value === "boolean";
const isNumber = (value: unknown): value is number => Number.isFinite(value);

const SETTING_VALIDATORS: Record<
  keyof SettingsConfig,
  (value: unknown) => boolean
> = {
  soundEnabled: isBoolean,
  soundVolume: isNumber,
  soundPreset: oneOf("mechanical", "typewriter", "soft"),
  caretStyle: oneOf("line", "block", "underline", "off"),
  smoothCaret: isBoolean,
  fontFamily: oneOf("jetbrains", "inter", "roboto", "courier"),
  quickRestart: oneOf("tab", "esc", "off"),
  blindMode: isBoolean,
  strictMode: isBoolean,
};

function isTestResult(value: unknown): value is TestResult {
  return (
    isObject(value) &&
    ["wpm", "accuracy", "mistakes", "timestamp"].every((key) =>
      isNumber(value[key])
    ) &&
    oneOf(15, 30, 60, 120)(value.timeMode) &&
    oneOf("easy", "medium", "hard")(value.difficulty) &&
    Array.isArray(value.wpmTimeline) &&
    value.wpmTimeline.every(isNumber)
  );
}

/**
 * Parses a backup file, keeping only well-formed values. Accepts both exported
 * backups and raw persisted store payloads. Throws on invalid JSON.
 */
export function parseBackup(raw: string): Backup {
  const parsed: unknown = JSON.parse(raw);
  const root =
    isObject(parsed) && isObject(parsed.state) ? parsed.state : parsed;
  if (!isObject(root)) return { settings: {} };

  const source = isObject(root.settings) ? root.settings : root;
  const settings = Object.fromEntries(
    Object.entries(SETTING_VALIDATORS)
      .filter(([key, isValid]) => isValid(source[key]))
      .map(([key]) => [key, source[key]])
  ) as Partial<SettingsConfig>;

  if (settings.soundVolume !== undefined) {
    settings.soundVolume = Math.max(0, Math.min(1, settings.soundVolume));
  }

  const backup: Backup = { settings };
  if (oneOf("dark", "light", "system")(source.theme))
    backup.theme = source.theme as string;
  if (typeof root.username === "string" && root.username.trim()) {
    backup.username = root.username.trim();
  }
  if (Array.isArray(root.history))
    backup.history = root.history.filter(isTestResult);

  return backup;
}
