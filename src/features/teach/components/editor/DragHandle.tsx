import { GripVertical } from "lucide-react";
import { useMessages } from "@/i18n/LanguageProvider";

/** Only for pointers. The menu and the arrows move with the keyboard. */
export function DragHandle() {
  const { editor } = useMessages();

  return (
    <span
      data-drag-handle
      aria-hidden
      title={editor.dragToMove}
      className="absolute inset-y-0 left-0 z-1 grid w-8 cursor-grab touch-none place-items-center text-muted-foreground hover:text-foreground"
    >
      <GripVertical className="h-4 w-4" />
    </span>
  );
}
