import { useRef, useState } from "react";
import type { Control } from "react-hook-form";
import { Plus, X } from "lucide-react";
import { FormBase } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import { FieldDescription, FieldLegend, FieldSet } from "@/components/ui/Field";
import { Textarea } from "@/components/ui/Textarea";
import {
  MAX_QUESTION_TEXT_LENGTH,
  MIN_ANSWERS,
  type QuestionFormValues,
} from "@/features/teach/schemas/curriculumSchemas";
import { useMessages } from "@/i18n/LanguageProvider";
import type { QuestionType } from "@/types/course";
import { cn } from "@/utils/cn";

const EMPTY_ANSWER = { answerText: "", reason: "", correct: false };

interface AnswersFieldProps {
  control: Control<QuestionFormValues>;
  type: QuestionType;
  /** Called with the id of a stored answer. */
  onRemoveStored: (answerId: number) => void;
}

export function AnswersField({
  control,
  type,
  onRemoveStored,
}: AnswersFieldProps) {
  const { editor } = useMessages();
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const [addedIndex, setAddedIndex] = useState<number | null>(null);
  const hasOneAnswer = type === "SINGLE_CHOICE";

  return (
    <FormBase control={control} name="answers">
      {({ value: answers, onChange, onBlur, ref }) => {
        const rightCount = answers.filter(({ correct }) => correct).length;
        // An old question can have too many right answers. None is marked then,
        // so that every one of them can be chosen.
        const isRightHidden = hasOneAnswer && rightCount > 1;

        return (
          <FieldSet className="gap-2.5">
            <FieldLegend variant="label" className="mb-0">
              {editor.answers}
            </FieldLegend>
            <FieldDescription>
              {hasOneAnswer ? editor.markOne : editor.markSeveral}
            </FieldDescription>
            {answers.map((answer, index) => {
              const place = index + 1;
              const isRight = answer.correct && !isRightHidden;
              const change = (changes: Partial<typeof answer>) =>
                onChange(answers.with(index, { ...answer, ...changes }));

              return (
                <div
                  key={index}
                  className={cn(
                    "grid grid-cols-[16px_minmax(0,1fr)_36px] items-start gap-3 rounded-lg border p-3",
                    isRight && "border-success bg-success-subtle"
                  )}
                >
                  <input
                    type={hasOneAnswer ? "radio" : "checkbox"}
                    name="right-answer"
                    checked={isRight}
                    aria-label={editor.markAnswer(place)}
                    onBlur={onBlur}
                    onChange={({ target }) =>
                      hasOneAnswer
                        ? onChange(
                            answers.map((other, otherIndex) => ({
                              ...other,
                              correct: otherIndex === index,
                            }))
                          )
                        : change({ correct: target.checked })
                    }
                    className="mt-3 h-4 w-4 accent-success"
                  />
                  <div className="grid gap-2">
                    <Textarea
                      ref={index === 0 ? ref : undefined}
                      value={answer.answerText}
                      rows={1}
                      maxLength={MAX_QUESTION_TEXT_LENGTH}
                      aria-label={editor.answerPlace(place)}
                      placeholder={editor.answerPlace(place)}
                      autoFocus={index === addedIndex}
                      onBlur={onBlur}
                      onChange={({ target }) =>
                        change({ answerText: target.value })
                      }
                      className="field-sizing-content min-h-10 scroll-mt-32"
                    />
                    <Textarea
                      value={answer.reason}
                      rows={1}
                      maxLength={MAX_QUESTION_TEXT_LENGTH}
                      aria-label={editor.whyAnswer(place)}
                      placeholder={editor.whyPlaceholder}
                      onBlur={onBlur}
                      onChange={({ target }) =>
                        change({ reason: target.value })
                      }
                      className="field-sizing-content min-h-10"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-muted-foreground"
                    aria-label={editor.deleteAnswer(place)}
                    disabled={answers.length <= MIN_ANSWERS}
                    onClick={() => {
                      if (answer.id !== undefined) onRemoveStored(answer.id);
                      onChange(answers.toSpliced(index, 1));
                      addButtonRef.current?.focus();
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              );
            })}
            <Button
              ref={addButtonRef}
              type="button"
              variant="ghost"
              size="sm"
              className="-ml-3 self-start text-primary"
              onClick={() => {
                setAddedIndex(answers.length);
                onChange([...answers, EMPTY_ANSWER]);
              }}
            >
              <Plus className="h-4 w-4" aria-hidden />
              {editor.addAnswer}
            </Button>
          </FieldSet>
        );
      }}
    </FormBase>
  );
}
