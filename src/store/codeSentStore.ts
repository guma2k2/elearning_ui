import { create } from "zustand";

interface CodeSentState {
  /** When this page asked for the newest code of an email, in milliseconds. */
  codeSent: { email: string; at: number } | null;
  setCodeSent: (email: string) => void;
}

/** Only in memory: after a reload, nobody knows how long the code still works. */
export const useCodeSentStore = create<CodeSentState>((set) => ({
  codeSent: null,
  setCodeSent: (email) => set({ codeSent: { email, at: Date.now() } }),
}));
