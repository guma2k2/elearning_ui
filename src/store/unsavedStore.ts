import { create } from "zustand";

interface UnsavedState {
  /** What is typed or chosen and not saved, by the id of its form. */
  names: Partial<Record<string, string>>;
  /** Waits until the user decides whether to lose `name`. */
  pendingLeave: { name: string; leave: () => void } | null;
  setUnsaved: (id: string, name: string | null) => void;
  /** Runs at once when nothing is unsaved. With ids, only those forms count. */
  requestLeave: (leave: () => void, ids?: string[]) => void;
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
  requestLeave: (leave, ids) => {
    const { names } = get();
    const name = (ids ?? Object.keys(names))
      .map((id) => names[id])
      .find((unsaved) => unsaved !== undefined);
    if (name === undefined) {
      leave();
    } else {
      set({ pendingLeave: { name, leave } });
    }
  },
  clearPendingLeave: () => set({ pendingLeave: null }),
}));
