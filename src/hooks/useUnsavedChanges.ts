import { useEffect, useId } from "react";
import { useUnsavedStore } from "@/store/unsavedStore";

/**
 * Makes links ask before they lose the changes. `name` is null without changes.
 * With a fixed id, `requestLeave` can ask about only this form.
 */
export function useUnsavedChanges(name: string | null, fixedId?: string) {
  const ownId = useId();
  const id = fixedId ?? ownId;
  const setUnsaved = useUnsavedStore((state) => state.setUnsaved);

  useEffect(() => {
    if (name === null) return;
    setUnsaved(id, name);
    return () => setUnsaved(id, null);
  }, [id, name, setUnsaved]);
}
