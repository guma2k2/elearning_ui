import { useEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import { QuestionAnswers } from "@/components/courses/QuestionAnswers";
import { Button } from "@/components/ui/Button";
import type { CheckedItem } from "@/features/admin/courseCheck";
import { CheckVideo } from "@/features/admin/components/review/CheckVideo";
import { useMessages } from "@/i18n/LanguageProvider";
import type { CurriculumItem } from "@/types/course";
import { cn } from "@/utils/cn";

function ItemContent({ item }: { item: CurriculumItem }) {
  const { editor } = useMessages();

  if (item.type === "quiz") {
    const questions = item.questions ?? [];
    return (
      <>
        {item.description && (
          <p className="max-w-[65ch] whitespace-pre-line break-words text-base">
            {item.description}
          </p>
        )}
        <h3
          className={cn(
            "font-semibold",
            questions.length === 0 && "text-warning-subtle-foreground"
          )}
        >
          {editor.questionCount(questions.length)}
        </h3>
        {questions.map((question, index) => (
          <div key={question.id} className="rounded-xl border p-4">
            <QuestionAnswers question={question} place={index + 1} />
          </div>
        ))}
      </>
    );
  }

  return (
    <>
      {item.videoId && <CheckVideo lecture={item} />}
      {item.lectureDetails && (
        <p className="max-w-[65ch] whitespace-pre-line break-words text-base">
          {item.lectureDetails}
        </p>
      )}
      {!item.videoId && !item.lectureDetails && (
        <p className="text-warning-subtle-foreground">{editor.empty}</p>
      )}
    </>
  );
}

interface CheckItemProps {
  items: readonly CheckedItem[];
  openItem: CheckedItem;
  /** False for the item that is shown until one is chosen. */
  isChosen: boolean;
  onOpen: (item: CheckedItem) => void;
  onClose: () => void;
}

/** One lesson or quiz. Needs a key per item. */
export function CheckItem({
  items,
  openItem,
  isChosen,
  onOpen,
  onClose,
}: CheckItemProps) {
  const { admin, editor, pagination } = useMessages();
  const { item, place, sectionTitle } = openItem;
  const index = items.indexOf(openItem);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (isChosen) headingRef.current?.focus();
    // Only when the item is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <article
      className={cn(
        "min-w-0 px-4 pb-12 pt-3 sm:px-6 lg:px-8 lg:pb-16 lg:pt-6",
        !isChosen && "max-lg:hidden"
      )}
    >
      <div className="max-w-[720px] space-y-5">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-7 items-center gap-1.5 rounded-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {editor.allLessons}
        </button>
        <div>
          <p className="break-words text-muted-foreground">{sectionTitle}</p>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="scroll-mt-32 break-words text-xl font-semibold outline-none"
          >
            {place} {item.title}
          </h2>
        </div>
        <ItemContent item={item} />
        <div className="flex items-center justify-between gap-3 border-t pt-5">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="px-4"
            disabled={index === 0}
            onClick={() => onOpen(items[index - 1])}
          >
            {pagination.previous}
          </Button>
          <span className="tabular-nums text-muted-foreground">
            {admin.check.place(index + 1, items.length)}
          </span>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="px-4"
            disabled={index === items.length - 1}
            onClick={() => onOpen(items[index + 1])}
          >
            {pagination.next}
          </Button>
        </div>
      </div>
    </article>
  );
}
