import { useEffect } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useMessages } from "@/i18n/LanguageProvider";
import { useUnsavedStore } from "@/store/unsavedStore";

/** Asks before unsaved changes are lost: here for links, in the browser's own dialog for a reload. */
export function LeaveGuard() {
  const { editor } = useMessages();
  const { names, pendingLeave, clearPendingLeave } = useUnsavedStore();
  const [unsavedName] = Object.values(names);
  const isUnsaved = unsavedName !== undefined;

  useEffect(() => {
    if (!isUnsaved) return;
    const askBrowser = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", askBrowser);
    return () => window.removeEventListener("beforeunload", askBrowser);
  }, [isUnsaved]);

  if (!pendingLeave) return null;

  return (
    <ConfirmDialog
      open
      onOpenChange={clearPendingLeave}
      title={editor.leaveTitle}
      description={editor.leaveText(unsavedName)}
      confirmLabel={editor.leave}
      destructive
      onConfirm={() => {
        clearPendingLeave();
        pendingLeave();
      }}
    />
  );
}
