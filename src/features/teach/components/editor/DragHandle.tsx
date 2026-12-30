import type { useSortable } from "@dnd-kit/sortable";
import { GripVertical } from "lucide-react";
import { useMessages } from "@/i18n/LanguageProvider";

type Sortable = ReturnType<typeof useSortable>;

interface DragHandleProps {
  activatorRef: Sortable["setActivatorNodeRef"];
  listeners: Sortable["listeners"];
}

/** Only for pointers. The menu and the arrows move with the keyboard. */
export function DragHandle({ activatorRef, listeners }: DragHandleProps) {
  const { editor } = useMessages();

  return (
    <span
      ref={activatorRef}
      aria-hidden
      title={editor.dragToMove}
      className="absolute inset-y-0 left-0 z-1 grid w-8 cursor-grab touch-none place-items-center text-muted-foreground hover:text-foreground"
      {...listeners}
    >
      <GripVertical className="h-4 w-4" />
    </span>
  );
}
