"use client";

import { useState, useRef } from "react";
import { useTheme } from "next-themes";
import {
  useSettingsStore,
  SoundPreset,
  CaretStyle,
  FontFamily,
  QuickRestart,
  SettingsConfig,
} from "@/store/settingsStore";
import { useProfileStore } from "@/store/profileStore";
import { playKeyClick } from "@/utils/soundEffects";
import { parseBackup } from "@/utils/backup";
import { useHydrated } from "@/hooks/useHydrated";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import OptionButton from "@/components/settings/OptionButton";
import Toggle from "@/components/settings/Toggle";
import {
  IconVolume,
  IconVolumeOff,
  IconSun,
  IconMoon,
  IconDeviceDesktop,
  IconRotateClockwise,
  IconAlertTriangle,
  IconDownload,
  IconUpload,
  IconTrash,
  IconVolume2,
  IconCheck,
} from "@tabler/icons-react";

export default function SettingsPage() {
  const hydrated = useHydrated();
  const [showClearModal, setShowClearModal] = useState(false);
  const [importStatus, setImportStatus] = useState<{
    message: string;
    isError: boolean;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { theme, setTheme } = useTheme();

  const {
    soundEnabled,
    soundVolume,
    soundPreset,
    caretStyle,
    smoothCaret,
    fontFamily,
    quickRestart,
    blindMode,
    strictMode,
    setSoundEnabled,
    setSoundVolume,
    setSoundPreset,
    setCaretStyle,
    setSmoothCaret,
    setFontFamily,
    setQuickRestart,
    setBlindMode,
    setStrictMode,
    updateSettings,
    resetSettings,
  } = useSettingsStore();

  const { history, username, clearHistory, setUsername } = useProfileStore();

  const handleTestSound = () => {
    playKeyClick(soundPreset, soundVolume, false);
  };

  const handleTestErrorSound = () => {
    playKeyClick(soundPreset, soundVolume, true);
  };

  const handleExportData = () => {
    const settings: SettingsConfig & { theme?: string } = {
      soundEnabled,
      soundVolume,
      soundPreset,
      caretStyle,
      smoothCaret,
      fontFamily,
      quickRestart,
      blindMode,
      strictMode,
      theme,
    };

    const data = {
      username,
      settings,
      history,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `typerush-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const showImportStatus = (message: string, isError: boolean) => {
    setImportStatus({ message, isError });
    setTimeout(() => setImportStatus(null), 4000);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    try {
      const backup = parseBackup(await file.text());
      const imported: string[] = [];

      if (Object.keys(backup.settings).length > 0 || backup.theme) {
        updateSettings(backup.settings);
        if (backup.theme) setTheme(backup.theme);
        imported.push("Settings");
      }
      if (backup.username) {
        setUsername(backup.username);
        imported.push("Profile");
      }
      if (backup.history?.length) {
        useProfileStore.setState({ history: backup.history });
        const count = backup.history.length;
        imported.push(`${count} test record${count === 1 ? "" : "s"}`);
      }

      if (imported.length) {
        showImportStatus(
          `Successfully imported: ${imported.join(", ")}!`,
          false
        );
      } else {
        showImportStatus(
          "Invalid backup format: No valid settings or history found.",
          true
        );
      }
    } catch {
      showImportStatus(
        "Failed to parse backup file. Please provide a valid JSON file.",
        true
      );
    } finally {
      input.value = "";
    }
  };

  if (!hydrated) return null;

  return (
    <div className="min-h-screen bg-[var(--background)] px-6 py-10 transition-colors">
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        {/* Header */}
        <div className="flex flex-col gap-2 border-b border-[var(--border)] pb-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--foreground)]">
            Settings
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Customize your typing experience, sound effects, themes, and manage
            your account data.
          </p>
        </div>

        {/* 1. SOUND & AUDIO */}
        <section className="flex flex-col gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center gap-3">
            <IconVolume className="text-[var(--accent)]" size={22} />
            <h2 className="text-lg font-bold text-[var(--foreground)]">
              Sound & Audio
            </h2>
          </div>

          <div className="flex flex-col gap-6 pt-2">
            <Toggle
              label="Sound Effects"
              description="Play audio feedback when pressing keys"
              checked={soundEnabled}
              onChange={setSoundEnabled}
            />

            {soundEnabled && (
              <>
                {/* Volume Slider */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-[var(--foreground)]">
                      Volume
                    </span>
                    <span className="text-[var(--muted)]">
                      {Math.round(soundVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.05"
                    value={soundVolume}
                    onChange={(e) => setSoundVolume(parseFloat(e.target.value))}
                    className="h-2 w-full cursor-pointer rounded-lg bg-[var(--border)] accent-[var(--accent)]"
                  />
                </div>

                {/* Preset Selector & Test Button */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[var(--foreground)]">
                      Sound Preset
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleTestSound}
                        className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] transition hover:border-[var(--accent)]"
                      >
                        <IconVolume2
                          size={14}
                          className="text-[var(--accent)]"
                        />{" "}
                        Test Key
                      </button>
                      <button
                        onClick={handleTestErrorSound}
                        className="flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-400 transition hover:border-red-500"
                      >
                        <IconVolumeOff size={14} /> Test Error
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {(
                      ["mechanical", "typewriter", "soft"] as SoundPreset[]
                    ).map((preset) => (
                      <OptionButton
                        key={preset}
                        active={soundPreset === preset}
                        onClick={() => {
                          setSoundPreset(preset);
                          playKeyClick(preset, soundVolume);
                        }}
                      >
                        {preset}
                      </OptionButton>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </section>

        {/* 2. APPEARANCE & THEME */}
        <section className="flex flex-col gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center gap-3">
            <IconSun className="text-[var(--accent)]" size={22} />
            <h2 className="text-lg font-bold text-[var(--foreground)]">
              Appearance & Styling
            </h2>
          </div>

          <div className="flex flex-col gap-6 pt-2">
            {/* Theme Switcher */}
            <div className="flex flex-col gap-3">
              <span className="text-sm font-medium text-[var(--foreground)]">
                Theme
              </span>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "dark", label: "Dark", icon: IconMoon },
                  { id: "light", label: "Light", icon: IconSun },
                  { id: "system", label: "System", icon: IconDeviceDesktop },
                ].map((t) => {
                  const Icon = t.icon;
                  return (
                    <OptionButton
                      key={t.id}
                      active={theme === t.id}
                      onClick={() => setTheme(t.id)}
                    >
                      <Icon size={16} /> {t.label}
                    </OptionButton>
                  );
                })}
              </div>
            </div>

            {/* Font Family */}
            <div className="flex flex-col gap-3">
              <span className="text-sm font-medium text-[var(--foreground)]">
                Font Family
              </span>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  {
                    id: "jetbrains",
                    label: "JetBrains Mono",
                    className: "font-mono",
                  },
                  { id: "inter", label: "Inter", className: "font-sans" },
                  {
                    id: "roboto",
                    label: "Roboto Mono",
                    className: "font-roboto",
                  },
                  {
                    id: "courier",
                    label: "Courier Prime",
                    className: "font-courier",
                  },
                ].map((f) => (
                  <OptionButton
                    key={f.id}
                    active={fontFamily === f.id}
                    onClick={() => setFontFamily(f.id as FontFamily)}
                  >
                    <span className="flex flex-col items-center gap-1">
                      <span className={f.className}>Aa Bb Cc</span>
                      <span className="text-[10px] opacity-75">{f.label}</span>
                    </span>
                  </OptionButton>
                ))}
              </div>
            </div>

            {/* Caret Style */}
            <div className="flex flex-col gap-3">
              <span className="text-sm font-medium text-[var(--foreground)]">
                Caret Cursor Style
              </span>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(["line", "block", "underline", "off"] as CaretStyle[]).map(
                  (style) => (
                    <OptionButton
                      key={style}
                      active={caretStyle === style}
                      onClick={() => setCaretStyle(style)}
                    >
                      {style}
                    </OptionButton>
                  )
                )}
              </div>
            </div>

            {/* Smooth Caret */}
            {caretStyle !== "off" && (
              <div className="border-border border-t pt-4">
                <Toggle
                  label="Smooth Caret Animation"
                  description="Smoothly slides the caret between characters"
                  checked={smoothCaret}
                  onChange={setSmoothCaret}
                />
              </div>
            )}
          </div>
        </section>

        {/* 3. TYPING BEHAVIOR */}
        <section className="flex flex-col gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center gap-3">
            <IconRotateClockwise className="text-[var(--accent)]" size={22} />
            <h2 className="text-lg font-bold text-[var(--foreground)]">
              Typing Behavior
            </h2>
          </div>

          <div className="flex flex-col gap-6 pt-2">
            {/* Quick Restart Hotkey */}
            <div className="flex flex-col gap-3">
              <div>
                <p className="font-semibold text-[var(--foreground)]">
                  Quick Restart Hotkey
                </p>
                <p className="text-xs text-[var(--muted)]">
                  Press this key during a test to instantly restart
                </p>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "tab", label: "Tab Key" },
                  { id: "esc", label: "Escape Key" },
                  { id: "off", label: "Disabled" },
                ].map((k) => (
                  <OptionButton
                    key={k.id}
                    active={quickRestart === k.id}
                    onClick={() => setQuickRestart(k.id as QuickRestart)}
                  >
                    {k.label}
                  </OptionButton>
                ))}
              </div>
            </div>

            <div className="border-border border-t pt-4">
              <Toggle
                label="Blind Mode"
                description="Hides live WPM and accuracy during tests to reduce distraction"
                checked={blindMode}
                onChange={setBlindMode}
              />
            </div>

            <div className="border-border border-t pt-4">
              <Toggle
                label="Strict Mode"
                description="Prevents advancing if you make a mistake until fixed"
                checked={strictMode}
                onChange={setStrictMode}
              />
            </div>
          </div>
        </section>

        {/* 4. DATA MANAGEMENT */}
        <section className="flex flex-col gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center gap-3">
            <IconDownload className="text-[var(--accent)]" size={22} />
            <h2 className="text-lg font-bold text-[var(--foreground)]">
              Data & Backup
            </h2>
          </div>

          <div className="flex flex-col gap-4 pt-2">
            <p className="text-xs text-[var(--muted)]">
              Your profile, test records, and settings are stored locally in
              your browser.
            </p>

            {importStatus && (
              <div
                className={`flex items-center gap-2 rounded-xl p-3 text-xs font-semibold ${
                  importStatus.isError
                    ? "border border-red-500/30 bg-red-500/10 text-red-400"
                    : "bg-accent/10 border border-[var(--accent)]/30 text-[var(--accent)]"
                }`}
              >
                {importStatus.isError ? (
                  <IconAlertTriangle size={16} />
                ) : (
                  <IconCheck size={16} />
                )}
                {importStatus.message}
              </div>
            )}

            <div className="flex flex-wrap gap-4">
              {/* Export */}
              <button
                onClick={handleExportData}
                className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-xs font-semibold text-[var(--foreground)] transition hover:border-[var(--accent)]"
              >
                <IconDownload size={16} className="text-[var(--accent)]" />{" "}
                Export Data (JSON)
              </button>

              {/* Import */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-xs font-semibold text-[var(--foreground)] transition hover:border-[var(--accent)]"
              >
                <IconUpload size={16} className="text-[var(--accent)]" /> Import
                Data (JSON)
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImportFile}
                accept=".json"
                className="hidden"
              />

              {/* Clear History */}
              <button
                onClick={() => setShowClearModal(true)}
                className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-400 transition hover:border-red-500"
              >
                <IconTrash size={16} /> Reset All History
              </button>

              {/* Reset Default Settings */}
              <button
                onClick={resetSettings}
                className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-xs font-semibold text-[var(--muted)] transition hover:text-[var(--foreground)] sm:ml-auto"
              >
                Reset Default Settings
              </button>
            </div>
          </div>
        </section>
      </div>

      {showClearModal && (
        <ConfirmDialog
          title="Reset all history?"
          message="This permanently deletes your test history, stats and streak. Your name and settings are kept. It cannot be undone unless you exported a backup."
          confirmLabel="Delete history"
          onCancel={() => setShowClearModal(false)}
          onConfirm={() => {
            clearHistory();
            setShowClearModal(false);
          }}
        />
      )}
    </div>
  );
}
