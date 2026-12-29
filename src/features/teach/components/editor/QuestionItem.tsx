import { Pencil, Trash2 } from "lucide-react";
import { QuestionAnswers } from "@/components/courses/QuestionAnswers";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Question } from "@/types/course";

interface QuestionItemProps {
  question: Question;
  /** From 1. */
  place: number;
  isLocked: boolean;
  isBusy: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export function QuestionItem({
  question,
  place,
  isLocked,
  isBusy,
  onEdit,
  onDelete,
}: QuestionItemProps) {
  const { editor } = useMessages();

  return (
    <QuestionAnswers
      question={question}
      place={place}
      actions={
        !isLocked && (
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={editor.editQuestion(place)}
              disabled={isBusy}
              onClick={onEdit}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={editor.deleteQuestion(place)}
              disabled={isBusy}
              onClick={onDelete}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </>
        )
      }
    />
  );
}
