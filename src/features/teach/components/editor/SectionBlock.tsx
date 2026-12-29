import type { ReactNode } from "react";
import { ChevronDown, ChevronRight, Plus } from "lucide-react";
import { DragHandle } from "@/features/teach/components/editor/DragHandle";
import { ItemRow } from "@/features/teach/components/editor/ItemRow";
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
  heldKey: string | null;
  canEdit: boolean;
  isExpanded: boolean;
  menu: ReactNode;
  /** Replaces the head while the section is edited. */
  form: ReactNode;
  onToggle: () => void;
  onOpenItem: (item: CurriculumItem) => void;
  onAddItem: (type: CurriculumItem["type"]) => void;
}

export function SectionBlock({
  section,
  place,
  openItem,
  heldKey,
  canEdit,
  isExpanded,
  menu,
  form,
  onToggle,
  onOpenItem,
  onAddItem,
}: SectionBlockProps) {
  const { editor } = useMessages();
  const { curriculums } = section;
  const isHeld = heldKey === getSectionKey(section.id);
  const isOpen = isExpanded && !isHeld;
  const Chevron = isOpen ? ChevronDown : ChevronRight;
  const newItem =
    openItem && !openItem.item && openItem.sectionId === section.id
      ? openItem
      : null;

  return (
    <section
      data-drag-key={getSectionKey(section.id)}
      className={cn("border-b", isHeld && "relative z-2 shadow-lg")}
    >
      {form ?? (
        <div
          className={cn(
            "relative flex items-center pr-2",
            isHeld && "bg-accent ring-1 ring-inset ring-primary"
          )}
        >
          {canEdit && <DragHandle />}
          <button
            type="button"
            data-drag-area
            aria-expanded={isOpen}
            onClick={onToggle}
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
                isHeld={heldKey === getItemKey(item)}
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
