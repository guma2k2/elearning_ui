import { useEffect, useId } from "react";
import { useUnsavedStore } from "@/store/unsavedStore";

/** Makes links ask before they lose the changes. `name` is null without changes. */
export function useUnsavedChanges(name: string | null) {
  const id = useId();
  const setUnsaved = useUnsavedStore((state) => state.setUnsaved);

  useEffect(() => {
    if (name === null) return;
    setUnsaved(id, name);
    return () => setUnsaved(id, null);
  }, [id, name, setUnsaved]);
}
