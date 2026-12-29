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
  isHeld: boolean;
  canMove: boolean;
  onOpen: () => void;
}

export function ItemRow({
  item,
  place,
  isOpen,
  isHeld,
  canMove,
  onOpen,
}: ItemRowProps) {
  const key = getItemKey(item);

  return (
    <li
      data-drag-key={key}
      className={cn("relative", isHeld && "z-2 shadow-lg")}
    >
      {canMove && <DragHandle />}
      <CurriculumItemButton
        item={item}
        place={place}
        isOpen={isOpen}
        id={key}
        data-drag-area
        onClick={onOpen}
        className={cn(
          "select-none pl-9",
          isHeld && "bg-accent ring-1 ring-inset ring-primary"
        )}
      />
    </li>
  );
}
