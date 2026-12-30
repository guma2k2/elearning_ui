import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CurriculumItemButton } from "@/components/courses/CurriculumItemButton";
import { DragHandle } from "@/features/teach/components/editor/DragHandle";
import type { CurriculumItem } from "@/types/course";
import { cn } from "@/utils/cn";
import { getItemKey } from "@/utils/itemKey";

interface ItemRowProps {
  item: CurriculumItem;
  /** Such as "2.3". */
  place: string;
  isOpen: boolean;
  canMove: boolean;
  onOpen: () => void;
}

export function ItemRow({
  item,
  place,
  isOpen,
  canMove,
  onOpen,
}: ItemRowProps) {
  const key = getItemKey(item);
  const {
    setNodeRef,
    setActivatorNodeRef,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: key });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "relative",
        isDragging && "z-2 cursor-grabbing shadow-lg **:cursor-grabbing"
      )}
    >
      {canMove && (
        <DragHandle
          activatorRef={setActivatorNodeRef}
          listeners={listeners}
        />
      )}
      <CurriculumItemButton
        item={item}
        place={place}
        isOpen={isOpen}
        id={key}
        onClick={onOpen}
        {...listeners}
        className={cn(
          "select-none pl-9",
          isDragging && "bg-accent ring-1 ring-inset ring-primary"
        )}
      />
    </li>
  );
}
