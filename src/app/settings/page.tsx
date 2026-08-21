"use client";

import { useEffect, useState, useRef } from "react";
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
  const [mounted, setMounted] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  const [importStatus, setImportStatus] = useState<{ message: string; isError: boolean } | null>(null);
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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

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
      theme: activeTheme,
    };

    const data = {
      username,
      settings,
      history,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `typerush-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const raw = event.target?.result as string;
        const parsed = JSON.parse(raw);

        // Accept direct root or Zustand persisted payload (state object)
        const root = parsed?.state || parsed;

        let importedSettingsCount = 0;
        let importedHistoryCount = 0;
        let importedUsername = false;

        // Check for settings payload either nested under `settings` or directly on root
        const settingsSource =
          root?.settings && typeof root.settings === "object"
            ? root.settings
            : root;

        if (settingsSource && typeof settingsSource === "object") {
          const newSettings: Partial<SettingsConfig> = {};

          if (typeof settingsSource.soundEnabled === "boolean") {
            newSettings.soundEnabled = settingsSource.soundEnabled;
            importedSettingsCount++;
          }
          if (typeof settingsSource.soundVolume === "number" && !isNaN(settingsSource.soundVolume)) {
            newSettings.soundVolume = Math.max(0, Math.min(1, settingsSource.soundVolume));
            importedSettingsCount++;
          }
          if (["mechanical", "typewriter", "soft"].includes(settingsSource.soundPreset)) {
            newSettings.soundPreset = settingsSource.soundPreset;
            importedSettingsCount++;
          }
          if (["line", "block", "underline", "off"].includes(settingsSource.caretStyle)) {
            newSettings.caretStyle = settingsSource.caretStyle;
            importedSettingsCount++;
          }
          if (typeof settingsSource.smoothCaret === "boolean") {
            newSettings.smoothCaret = settingsSource.smoothCaret;
            importedSettingsCount++;
          }
          if (["jetbrains", "inter", "roboto", "courier"].includes(settingsSource.fontFamily)) {
            newSettings.fontFamily = settingsSource.fontFamily;
            importedSettingsCount++;
          }
          if (["tab", "esc", "off"].includes(settingsSource.quickRestart)) {
            newSettings.quickRestart = settingsSource.quickRestart;
            importedSettingsCount++;
          }
          if (typeof settingsSource.blindMode === "boolean") {
            newSettings.blindMode = settingsSource.blindMode;
            importedSettingsCount++;
          }
          if (typeof settingsSource.strictMode === "boolean") {
            newSettings.strictMode = settingsSource.strictMode;
            importedSettingsCount++;
          }

          if (Object.keys(newSettings).length > 0) {
            updateSettings(newSettings);
          }

          // Import theme if present
          if (
            typeof settingsSource.theme === "string" &&
            ["dark", "light", "system"].includes(settingsSource.theme)
          ) {
            setTheme(settingsSource.theme);
            importedSettingsCount++;
          }
        }

        // Import username if present
        if (typeof root?.username === "string" && root.username.trim().length > 0) {
          setUsername(root.username.trim());
          importedUsername = true;
        }

        // Import history if present
        if (Array.isArray(root?.history)) {
          useProfileStore.setState({ history: root.history });
          importedHistoryCount = root.history.length;
        }

        if (importedSettingsCount > 0 || importedHistoryCount > 0 || importedUsername) {
          const parts: string[] = [];
          if (importedSettingsCount > 0) parts.push("Settings");
          if (importedUsername) parts.push("Profile");
          if (importedHistoryCount > 0) parts.push(`${importedHistoryCount} test record${importedHistoryCount === 1 ? "" : "s"}`);

          setImportStatus({
            message: `Successfully imported: ${parts.join(", ")}!`,
            isError: false,
          });
          setTimeout(() => setImportStatus(null), 4000);
        } else {
          setImportStatus({
            message: "Invalid backup format: No valid settings or history found.",
            isError: true,
          });
          setTimeout(() => setImportStatus(null), 4000);
        }
      } catch {
        setImportStatus({
          message: "Failed to parse backup file. Please provide a valid JSON file.",
          isError: true,
        });
        setTimeout(() => setImportStatus(null), 4000);
      } finally {
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    };
    reader.readAsText(file);
  };

  const activeTheme = mounted ? theme : "dark";
  const activeSoundPreset = mounted ? soundPreset : "mechanical";
  const activeCaretStyle = mounted ? caretStyle : "line";
  const activeFontFamily = mounted ? fontFamily : "jetbrains";
  const activeQuickRestart = mounted ? quickRestart : "tab";

  return (
    <div className="min-h-screen bg-[var(--background)] py-10 px-6 transition-colors">
      <div className="mx-auto max-w-6xl flex flex-col gap-10">
        
        {/* Header */}
        <div className="flex flex-col gap-2 border-b border-[var(--border)] pb-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--foreground)]">
            Settings
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Customize your typing experience, sound effects, themes, and manage your account data.
          </p>
        </div>

        {/* 1. SOUND & AUDIO */}
        <section className="flex flex-col gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center gap-3">
            <IconVolume className="text-[var(--accent)]" size={22} />
            <h2 className="text-lg font-bold text-[var(--foreground)]">Sound & Audio</h2>
          </div>

          <div className="flex flex-col gap-6 pt-2">
            {/* Enable Sound */}
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-[var(--foreground)]">Sound Effects</p>
                <p className="text-xs text-[var(--muted)]">Play audio feedback when pressing keys</p>
              </div>
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                suppressHydrationWarning
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  soundEnabled ? "bg-[var(--accent)]" : "bg-[var(--border)]"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    soundEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {soundEnabled && (
              <>
                {/* Volume Slider */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-[var(--foreground)]">Volume</span>
                    <span className="text-[var(--muted)]">{Math.round(soundVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.05"
                    value={soundVolume}
                    onChange={(e) => setSoundVolume(parseFloat(e.target.value))}
                    className="accent-[var(--accent)] w-full cursor-pointer h-2 rounded-lg bg-[var(--border)]"
                  />
                </div>

                {/* Preset Selector & Test Button */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[var(--foreground)]">Sound Preset</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleTestSound}
                        className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] transition hover:border-[var(--accent)]"
                      >
                        <IconVolume2 size={14} className="text-[var(--accent)]" /> Test Key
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
                    {(["mechanical", "typewriter", "soft"] as SoundPreset[]).map((preset) => (
                      <button
                        key={preset}
                        onClick={() => {
                          setSoundPreset(preset);
                          playKeyClick(preset, soundVolume);
                        }}
                        suppressHydrationWarning
                        className={`capitalize rounded-xl border p-3 text-xs font-semibold transition ${
                          activeSoundPreset === preset
                            ? "border-[var(--accent)] bg-color-mix(in_srgb,var(--accent)_10%,transparent) text-[var(--accent)]"
                            : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)] hover:text-[var(--foreground)]"
                        }`}
                      >
                        {preset}
                      </button>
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
            <h2 className="text-lg font-bold text-[var(--foreground)]">Appearance & Styling</h2>
          </div>

          <div className="flex flex-col gap-6 pt-2">
            {/* Theme Switcher */}
            <div className="flex flex-col gap-3">
              <span className="text-sm font-medium text-[var(--foreground)]">Theme</span>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "dark", label: "Dark", icon: IconMoon },
                  { id: "light", label: "Light", icon: IconSun },
                  { id: "system", label: "System", icon: IconDeviceDesktop },
                ].map((t) => {
                  const Icon = t.icon;
                  const isActive = activeTheme === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setTheme(t.id)}
                      suppressHydrationWarning
                      className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-xs font-semibold transition ${
                        isActive
                          ? "border-[var(--accent)] bg-color-mix(in_srgb,var(--accent)_10%,transparent) text-[var(--accent)]"
                          : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      <Icon size={16} /> {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Font Family */}
            <div className="flex flex-col gap-3">
              <span className="text-sm font-medium text-[var(--foreground)]">Font Family</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: "jetbrains", label: "JetBrains Mono", class: "font-mono" },
                  { id: "inter", label: "Inter", class: "font-sans" },
                  { id: "roboto", label: "Roboto Mono", class: "font-mono" },
                  { id: "courier", label: "Courier Prime", class: "font-serif" },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFontFamily(f.id as FontFamily)}
                    suppressHydrationWarning
                    className={`flex flex-col items-center justify-center gap-1 rounded-xl border p-3 text-xs font-semibold transition ${
                      activeFontFamily === f.id
                        ? "border-[var(--accent)] bg-color-mix(in_srgb,var(--accent)_10%,transparent) text-[var(--accent)]"
                        : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    <span className={f.class}>Aa Bb Cc</span>
                    <span className="text-[10px] opacity-75">{f.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Caret Style */}
            <div className="flex flex-col gap-3">
              <span className="text-sm font-medium text-[var(--foreground)]">Caret Cursor Style</span>
              <div className="grid grid-cols-4 gap-3">
                {(["line", "block", "underline", "off"] as CaretStyle[]).map((style) => (
                  <button
                    key={style}
                    onClick={() => setCaretStyle(style)}
                    suppressHydrationWarning
                    className={`capitalize rounded-xl border p-3 text-xs font-semibold transition ${
                      activeCaretStyle === style
                        ? "border-[var(--accent)] bg-color-mix(in_srgb,var(--accent)_10%,transparent) text-[var(--accent)]"
                        : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            {/* Smooth Caret */}
            {activeCaretStyle !== "off" && (
              <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
                <div>
                  <p className="font-semibold text-[var(--foreground)]">Smooth Caret Animation</p>
                  <p className="text-xs text-[var(--muted)]">Smoothly slides the caret between characters</p>
                </div>
                <button
                  onClick={() => setSmoothCaret(!smoothCaret)}
                  suppressHydrationWarning
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    smoothCaret ? "bg-[var(--accent)]" : "bg-[var(--border)]"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      smoothCaret ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 3. TYPING BEHAVIOR */}
        <section className="flex flex-col gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center gap-3">
            <IconRotateClockwise className="text-[var(--accent)]" size={22} />
            <h2 className="text-lg font-bold text-[var(--foreground)]">Typing Behavior</h2>
          </div>

          <div className="flex flex-col gap-6 pt-2">
            {/* Quick Restart Hotkey */}
            <div className="flex flex-col gap-3">
              <div>
                <p className="font-semibold text-[var(--foreground)]">Quick Restart Hotkey</p>
                <p className="text-xs text-[var(--muted)]">Press this key during a test to instantly restart</p>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "tab", label: "Tab Key" },
                  { id: "esc", label: "Escape Key" },
                  { id: "off", label: "Disabled" },
                ].map((k) => (
                  <button
                    key={k.id}
                    onClick={() => setQuickRestart(k.id as QuickRestart)}
                    suppressHydrationWarning
                    className={`rounded-xl border p-3 text-xs font-semibold transition ${
                      activeQuickRestart === k.id
                        ? "border-[var(--accent)] bg-color-mix(in_srgb,var(--accent)_10%,transparent) text-[var(--accent)]"
                        : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {k.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Blind Mode */}
            <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
              <div>
                <p className="font-semibold text-[var(--foreground)]">Blind Mode</p>
                <p className="text-xs text-[var(--muted)]">Hides live WPM and accuracy during tests to reduce distraction</p>
              </div>
              <button
                onClick={() => setBlindMode(!blindMode)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  blindMode ? "bg-[var(--accent)]" : "bg-[var(--border)]"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    blindMode ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {/* Strict Mode */}
            <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
              <div>
                <p className="font-semibold text-[var(--foreground)]">Strict Mode</p>
                <p className="text-xs text-[var(--muted)]">Prevents advancing if you make a mistake until fixed</p>
              </div>
              <button
                onClick={() => setStrictMode(!strictMode)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  strictMode ? "bg-[var(--accent)]" : "bg-[var(--border)]"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    strictMode ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* 4. DATA MANAGEMENT */}
        <section className="flex flex-col gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center gap-3">
            <IconDownload className="text-[var(--accent)]" size={22} />
            <h2 className="text-lg font-bold text-[var(--foreground)]">Data & Backup</h2>
          </div>

          <div className="flex flex-col gap-4 pt-2">
            <p className="text-xs text-[var(--muted)]">
              Your profile, test records, and settings are stored locally in your browser.
            </p>

            {importStatus && (
              <div
                className={`flex items-center gap-2 rounded-xl p-3 text-xs font-semibold ${
                  importStatus.isError
                    ? "border border-red-500/30 bg-red-500/10 text-red-400"
                    : "border border-[var(--accent)]/30 bg-color-mix(in_srgb,var(--accent)_15%,transparent) text-[var(--accent)]"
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
                <IconDownload size={16} className="text-[var(--accent)]" /> Export Data (JSON)
              </button>

              {/* Import */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-xs font-semibold text-[var(--foreground)] transition hover:border-[var(--accent)]"
              >
                <IconUpload size={16} className="text-[var(--accent)]" /> Import Data (JSON)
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
                className="ml-auto flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-xs font-semibold text-[var(--muted)] transition hover:text-[var(--foreground)]"
              >
                Reset Default Settings
              </button>
            </div>
          </div>
        </section>

      </div>

      {/* Clear Confirmation Modal */}
      {showClearModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="flex w-full max-w-md flex-col gap-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-red-500">
              <IconAlertTriangle size={24} />
              <h3 className="text-lg font-bold text-[var(--foreground)]">Reset All Data?</h3>
            </div>
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              This action will permanently delete all your test history, stats, streak data, and profile settings. This cannot be undone unless you exported a backup!
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowClearModal(false)}
                className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-xs font-semibold text-[var(--foreground)] transition hover:bg-[var(--surface)]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  clearHistory();
                  setShowClearModal(false);
                }}
                className="rounded-xl bg-red-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-600"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
