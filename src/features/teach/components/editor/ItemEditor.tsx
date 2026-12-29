import { useEffect, useRef } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { DeletedContent } from "@/features/teach/components/editor/DeleteContentDialog";
import { LessonForm } from "@/features/teach/components/editor/LessonForm";
import { QuizForm } from "@/features/teach/components/editor/QuizForm";
import { getItemKey } from "@/features/teach/contentOrder";
import type { OpenItem } from "@/features/teach/openItem";
import { useMessages } from "@/i18n/LanguageProvider";
import type { CurriculumItem, Section } from "@/types/course";

interface ItemEditorProps {
  courseId: number;
  sections: Section[];
  openItem: OpenItem;
  isLocked: boolean;
  isBusy: boolean;
  onMove: (key: string, by: -1 | 1) => void;
  onCreated: (item: CurriculumItem) => void;
  onDelete: (content: DeletedContent) => void;
  onClose: () => void;
}

export function ItemEditor({
  courseId,
  sections,
  openItem,
  isLocked,
  isBusy,
  onMove,
  onCreated,
  onDelete,
  onClose,
}: ItemEditorProps) {
  const { editor } = useMessages();
  const { sectionId, type, item: openedItem } = openItem;

  const sectionIndex = sections.findIndex(({ id }) => id === sectionId);
  const section = sections.find(({ id }) => id === sectionId);
  const itemKey = openedItem && getItemKey(openedItem);
  const itemIndex =
    section?.curriculums.findIndex((item) => getItemKey(item) === itemKey) ??
    -1;
  const isInList = itemIndex !== -1;
  const item = section?.curriculums[itemIndex] ?? openedItem;

  const editorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // A new item has no heading to read yet, so its first field gets the focus.
    editorRef.current
      ?.querySelector<HTMLElement>(openedItem ? "h2" : "#itemTitle")
      ?.focus();
    // Only when the item is opened, not when it is stored.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const newName = type === "quiz" ? editor.newQuiz : editor.newLesson;
  const formProps = {
    courseId,
    sectionId,
    isLocked,
    isBusy,
    onCreated,
  };

  return (
    <div
      ref={editorRef}
      data-item-open
      className="min-w-0 space-y-5 px-4 pb-12 pt-3 sm:px-6 lg:px-8 lg:pb-16 lg:pt-6"
    >
      <button
        type="button"
        onClick={onClose}
        className="inline-flex min-h-7 items-center gap-1.5 rounded-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {editor.allLessons}
      </button>
      <div className="flex max-w-[720px] items-start justify-between gap-4">
        <div className="min-w-0">
          {section && (
            <p className="break-words text-muted-foreground">
              {sectionIndex + 1}. {section.title}
            </p>
          )}
          <h2
            tabIndex={-1}
            className="scroll-mt-32 break-words text-xl font-semibold outline-none"
          >
            {isInList && `${sectionIndex + 1}.${itemIndex + 1} `}
            {item?.title ?? newName}
          </h2>
        </div>
        {!isLocked && (
          <div className="flex shrink-0">
            {isInList && itemKey && (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={editor.moveUp}
                  disabled={isBusy || itemIndex === 0}
                  onClick={() => onMove(itemKey, -1)}
                >
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={editor.moveDown}
                  disabled={
                    isBusy || itemIndex === section!.curriculums.length - 1
                  }
                  onClick={() => onMove(itemKey, 1)}
                >
                  <ArrowDown className="h-4 w-4" />
                </Button>
              </>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={item ? editor.delete : editor.discard}
              disabled={isBusy}
              onClick={() =>
                item
                  ? onDelete({ type, id: item.id, title: item.title })
                  : onClose()
              }
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
      <div className="max-w-[720px]">
        {type === "quiz" ? (
          <QuizForm
            {...formProps}
            quiz={item?.type === "quiz" ? item : undefined}
          />
        ) : (
          <LessonForm
            {...formProps}
            lesson={item?.type === "lecture" ? item : undefined}
          />
        )}
      </div>
    </div>
  );
}
