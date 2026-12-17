import { create } from "zustand";
import {
  TimeMode,
  Difficulty,
  TestStatus,
  WordState,
  CharState,
  TestResult,
} from "@/types";
import { generateWords } from "@/utils/generateWords";
import { calculateWpm, calculateAccuracy } from "@/utils/calculateWpm";
import { useProfileStore } from "./profileStore";
import { useSettingsStore } from "./settingsStore";
import { playKeyClick } from "@/utils/soundEffects";

const WORD_BATCH = 60;
/** Append another batch once this few words remain, so fast typists never run out. */
const WORD_REFILL_THRESHOLD = 20;

interface TypingStore {
  timeMode: TimeMode;
  difficulty: Difficulty;

  status: TestStatus;
  words: WordState[];
  currentWordIndex: number;
  currentCharIndex: number;
  timeLeft: number;
  startedAt: number | null;

  wpm: number;
  accuracy: number;
  mistakes: number;
  correctChars: number;
  totalTypedChars: number;
  wpmTimeline: number[];

  result: TestResult | null;
  /** True when the test was stopped by hand; such runs are not saved to history. */
  stoppedEarly: boolean;

  setTimeMode: (mode: TimeMode) => void;
  setDifficulty: (diff: Difficulty) => void;
  startTest: () => void;
  initializeTest: () => void;
  finishTest: () => void;
  stopTest: () => void;
  handleInput: (key: string) => void;
  tickTimer: () => void;
}

/** Returns a copy of `words` with one character's status changed. */
function setCharStatus(
  words: WordState[],
  wordIndex: number,
  charIndex: number,
  status: CharState["status"]
): WordState[] {
  return words.map((word, i) =>
    i === wordIndex
      ? {
          ...word,
          chars: word.chars.map((c, j) =>
            j === charIndex ? { ...c, status } : c
          ),
        }
      : word
  );
}

/** Seconds since the test began, clamped to [1, timeMode] to avoid WPM spikes. */
function elapsedSeconds(startedAt: number | null, timeMode: number): number {
  if (startedAt === null) return 1;
  return Math.min(timeMode, Math.max(1, (Date.now() - startedAt) / 1000));
}

function playKeySound(isError: boolean) {
  const { soundEnabled, soundPreset, soundVolume } =
    useSettingsStore.getState();
  if (soundEnabled) playKeyClick(soundPreset, soundVolume, isError);
}

export const useTypingStore = create<TypingStore>((set, get) => {
  /** Freezes the final stats and moves to the results screen. */
  const complete = (stoppedEarly: boolean) => {
    const {
      status,
      startedAt,
      correctChars,
      accuracy,
      mistakes,
      timeMode,
      difficulty,
      wpmTimeline,
    } = get();
    if (status !== "running") return;

    const wpm = calculateWpm(correctChars, elapsedSeconds(startedAt, timeMode));
    const result: TestResult = {
      wpm,
      accuracy,
      mistakes,
      timeMode,
      difficulty,
      timestamp: Date.now(),
      wpmTimeline: [...wpmTimeline, wpm],
    };

    if (!stoppedEarly) useProfileStore.getState().addResult(result);

    set({ status: "finished", wpm, result, stoppedEarly });
  };

  return {
    timeMode: 30,
    difficulty: "medium",

    status: "idle",
    words: [],
    currentWordIndex: 0,
    currentCharIndex: 0,
    timeLeft: 30,
    startedAt: null,

    wpm: 0,
    accuracy: 100,
    mistakes: 0,
    correctChars: 0,
    totalTypedChars: 0,
    wpmTimeline: [],

    result: null,
    stoppedEarly: false,

    setTimeMode: (mode) => {
      set({ timeMode: mode });
      get().initializeTest();
    },

    setDifficulty: (diff) => {
      set({ difficulty: diff });
      get().initializeTest();
    },

    initializeTest: () => {
      const { difficulty, timeMode } = get();

      set({
        status: "idle",
        words: generateWords(difficulty, WORD_BATCH),
        currentWordIndex: 0,
        currentCharIndex: 0,
        timeLeft: timeMode,
        startedAt: null,
        wpm: 0,
        accuracy: 100,
        mistakes: 0,
        correctChars: 0,
        totalTypedChars: 0,
        wpmTimeline: [],
        result: null,
        stoppedEarly: false,
      });
    },

    startTest: () => {
      const { words, status } = get();
      if (status !== "idle" || !words.length) return;
      set({ status: "running", startedAt: Date.now() });
    },

    finishTest: () => complete(false),
    stopTest: () => complete(true),

    tickTimer: () => {
      const {
        status,
        timeLeft,
        timeMode,
        correctChars,
        startedAt,
        wpmTimeline,
      } = get();
      if (status !== "running") return;

      if (timeLeft <= 1) {
        set({ timeLeft: 0 });
        get().finishTest();
        return;
      }

      const wpm = calculateWpm(
        correctChars,
        elapsedSeconds(startedAt, timeMode)
      );
      set({ timeLeft: timeLeft - 1, wpm, wpmTimeline: [...wpmTimeline, wpm] });
    },

    handleInput: (key) => {
      const isBackspace = key === "Backspace";
      if (!isBackspace && key.length !== 1) return;

      if (get().status === "finished") return;
      // Only a printable, non-space character starts the clock.
      if (get().status === "idle") {
        if (isBackspace || key === " ") return;
        get().startTest();
      }

      const {
        words,
        difficulty,
        currentWordIndex,
        currentCharIndex,
        mistakes,
        correctChars,
        totalTypedChars,
        timeMode,
        startedAt,
      } = get();
      const currentWord = words[currentWordIndex];
      if (!currentWord) return;

      const { strictMode } = useSettingsStore.getState();

      if (isBackspace) {
        if (currentCharIndex === 0) return;
        const index = currentCharIndex - 1;
        const wasCorrect = currentWord.chars[index].status === "correct";

        playKeySound(false);
        set({
          words: setCharStatus(words, currentWordIndex, index, "pending"),
          currentCharIndex: index,
          // Retyping a deleted character must not count it twice.
          correctChars: wasCorrect ? correctChars - 1 : correctChars,
        });
        return;
      }

      if (key === " ") {
        if (currentCharIndex === 0) return;
        // Strict mode: the word has to be finished before moving on.
        if (strictMode && currentCharIndex < currentWord.chars.length) return;

        playKeySound(false);
        const needsMoreWords =
          words.length - currentWordIndex <= WORD_REFILL_THRESHOLD;
        set({
          words: needsMoreWords
            ? [...words, ...generateWords(difficulty, WORD_BATCH)]
            : words,
          currentWordIndex: currentWordIndex + 1,
          currentCharIndex: 0,
        });
        return;
      }

      const expected = currentWord.chars[currentCharIndex];
      if (!expected) return;

      const isCorrect = key === expected.char;
      playKeySound(!isCorrect);

      const newMistakes = isCorrect ? mistakes : mistakes + 1;
      const newCorrectChars = isCorrect ? correctChars + 1 : correctChars;
      const newTotalChars = totalTypedChars + 1;

      set({
        words: setCharStatus(
          words,
          currentWordIndex,
          currentCharIndex,
          isCorrect ? "correct" : "wrong"
        ),
        // Strict mode holds the cursor on a wrong character until it is fixed.
        currentCharIndex:
          isCorrect || !strictMode ? currentCharIndex + 1 : currentCharIndex,
        mistakes: newMistakes,
        correctChars: newCorrectChars,
        totalTypedChars: newTotalChars,
        wpm: calculateWpm(newCorrectChars, elapsedSeconds(startedAt, timeMode)),
        accuracy: calculateAccuracy(newTotalChars, newMistakes),
      });
    },
  };
});
