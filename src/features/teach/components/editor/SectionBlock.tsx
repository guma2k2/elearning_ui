import type { ReactNode } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, ChevronRight, Plus } from "lucide-react";
import { DragHandle } from "@/features/teach/components/editor/DragHandle";
import { ItemRow } from "@/features/teach/components/editor/ItemRow";
import { SortableList } from "@/features/teach/components/editor/SortableList";
import { getSectionKey } from "@/features/teach/contentOrder";
import type { OpenItem } from "@/features/teach/openItem";
import { useMessages } from "@/i18n/LanguageProvider";
import type { CurriculumItem, Section } from "@/types/course";
import { cn } from "@/utils/cn";
import { getItemKey } from "@/utils/itemKey";

interface SectionBlockProps {
  section: Section;
  /** From 1. */
  place: number;
  openItem: OpenItem | null;
  canEdit: boolean;
  isBusy: boolean;
  isExpanded: boolean;
  menu: ReactNode;
  /** Replaces the head while the section is edited. */
  form: ReactNode;
  onReorder: (key: string, by: number) => void;
  onToggle: () => void;
  onOpenItem: (item: CurriculumItem) => void;
  onAddItem: (type: CurriculumItem["type"]) => void;
}

export function SectionBlock({
  section,
  place,
  openItem,
  canEdit,
  isBusy,
  isExpanded,
  menu,
  form,
  onReorder,
  onToggle,
  onOpenItem,
  onAddItem,
}: SectionBlockProps) {
  const { editor } = useMessages();
  const { curriculums } = section;
  const {
    setNodeRef,
    setActivatorNodeRef,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: getSectionKey(section.id) });
  // A closed section is shorter to drag.
  const isOpen = isExpanded && !isDragging;
  const Chevron = isOpen ? ChevronDown : ChevronRight;
  const newItem =
    openItem && !openItem.item && openItem.sectionId === section.id
      ? openItem
      : null;

  return (
    <section
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "border-b",
        isDragging &&
          "relative z-2 cursor-grabbing bg-background shadow-lg **:cursor-grabbing"
      )}
    >
      {form ?? (
        <div
          className={cn(
            "relative flex items-center pr-2",
            isDragging && "bg-accent ring-1 ring-inset ring-primary"
          )}
        >
          {canEdit && (
            <DragHandle
              activatorRef={setActivatorNodeRef}
              listeners={listeners}
            />
          )}
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={onToggle}
            {...listeners}
            className="flex min-h-12 min-w-0 flex-1 select-none items-center gap-2 py-2 pl-9 pr-2 text-left font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <Chevron className="h-4 w-4 shrink-0" aria-hidden />
            <span className="min-w-0 flex-1 break-words">
              {place}. {section.title}
            </span>
          </button>
          {canEdit && menu}
        </div>
      )}
      {isOpen && (
        <>
          <SortableList
            keys={curriculums.map(getItemKey)}
            onReorder={onReorder}
            disabled={!canEdit || isBusy}
          >
            <ul>
              {curriculums.map((item, index) => (
                <ItemRow
                  key={getItemKey(item)}
                  item={item}
                  place={`${place}.${index + 1}`}
                  isOpen={
                    openItem?.item !== undefined &&
                    getItemKey(openItem.item) === getItemKey(item)
                  }
                  canMove={canEdit}
                  onOpen={() => onOpenItem(item)}
                />
              ))}
              {newItem && (
                <li
                  aria-current
                  className="bg-accent py-2.5 pl-16 pr-4 font-medium ring-1 ring-inset ring-primary"
                >
                  {place}.{curriculums.length + 1}{" "}
                  {newItem.type === "quiz" ? editor.newQuiz : editor.newLesson}
                </li>
              )}
            </ul>
          </SortableList>
          {curriculums.length === 0 && !newItem && (
            <p className="py-1 pl-16 pr-4 text-muted-foreground">
              {editor.noLessons}
            </p>
          )}
          {canEdit && (
            <div className="flex gap-4 pb-3 pl-16 pr-4 pt-1">
              <AddButton onClick={() => onAddItem("lecture")}>
                {editor.lessonType}
              </AddButton>
              <AddButton onClick={() => onAddItem("quiz")}>
                {editor.quizType}
              </AddButton>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function AddButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Plus className="h-4 w-4" aria-hidden />
      {children}
    </button>
  );
}
