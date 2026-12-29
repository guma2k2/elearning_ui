import { create } from "zustand";

interface UnsavedState {
  /** What is typed or chosen and not saved, by the id of its form. */
  names: Record<string, string>;
  /** Waits until the user decides whether to lose it. */
  pendingLeave: (() => void) | null;
  setUnsaved: (id: string, name: string | null) => void;
  /** Runs at once when nothing is unsaved. */
  requestLeave: (leave: () => void) => void;
  clearPendingLeave: () => void;
}

export const useUnsavedStore = create<UnsavedState>((set, get) => ({
  names: {},
  pendingLeave: null,
  setUnsaved: (id, name) =>
    set((state) => {
      const names = { ...state.names };
      delete names[id];
      if (name !== null) names[id] = name;
      return { names };
    }),
  requestLeave: (leave) => {
    if (Object.keys(get().names).length === 0) {
      leave();
    } else {
      set({ pendingLeave: leave });
    }
  },
  clearPendingLeave: () => set({ pendingLeave: null }),
}));
