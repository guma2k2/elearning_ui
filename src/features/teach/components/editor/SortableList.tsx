import type { ReactNode } from "react";
import {
  closestCenter,
  DndContext,
  MeasuringStrategy,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

// The page announces the new place itself, in the language of the user.
const SILENT: Announcements = {
  onDragStart: () => undefined,
  onDragOver: () => undefined,
  onDragEnd: () => undefined,
  onDragCancel: () => undefined,
};

interface SortableListProps {
  keys: string[];
  /** Moves the row with this key `by` places. */
  onReorder: (key: string, by: number) => void;
  disabled: boolean;
  children: ReactNode;
}

/** A row can only be dropped among the rows of its own list. */
export function SortableList({
  keys,
  onReorder,
  disabled,
  children,
}: SortableListProps) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // The delay lets a swipe still scroll the list.
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 5 },
    })
  );

  const drop = ({ active, over }: DragEndEvent) => {
    if (!over || over.id === active.id) return;
    const key = String(active.id);
    onReorder(key, keys.indexOf(String(over.id)) - keys.indexOf(key));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis]}
      // A dragged section closes, which moves the rows after the drag starts.
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      accessibility={{ announcements: SILENT }}
      onDragEnd={drop}
    >
      <SortableContext
        items={keys}
        strategy={verticalListSortingStrategy}
        disabled={disabled}
      >
        {children}
      </SortableContext>
    </DndContext>
  );
}
