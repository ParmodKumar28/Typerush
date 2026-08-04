import { create } from "zustand";
import { persist } from "zustand/middleware";
import { TestResult } from "@/types";

interface ProfileState {
  username: string;
  history: TestResult[];
  
  setUsername: (name: string) => void;
  addResult: (result: TestResult) => void;
  clearHistory: () => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      username: "Guest Typist",
      history: [],
      
      setUsername: (name) => set({ username: name }),
      
      addResult: (result) => set((state) => ({ 
        history: [result, ...state.history] // Keep latest tests at the beginning
      })),
      
      clearHistory: () => set({ history: [] }),
    }),
    {
      name: "typerush-profile-storage", // key in localStorage
    }
  )
);
