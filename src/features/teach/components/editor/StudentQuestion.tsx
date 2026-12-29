import { useState } from "react";
import { PersonAvatar } from "@/components/PersonAvatar";
import { Button } from "@/components/ui/Button";
import { AnswerForm } from "@/features/teach/components/editor/AnswerForm";
import { AnswerItem } from "@/features/teach/components/editor/AnswerItem";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import type { QuestionLecture } from "@/types/learning";

interface StudentQuestionProps {
  courseId: number;
  question: QuestionLecture;
  /** With its number, such as "2.3 Replace parts with mocks". */
  lessonName: string;
}

export function StudentQuestion({
  courseId,
  question,
  lessonName,
}: StudentQuestionProps) {
  const { editor } = useMessages();
  const { formatDate } = useDateFormat();
  const [isAnswering, setIsAnswering] = useState(false);
  const { student, answers } = question;
  const name = `${student.firstName} ${student.lastName}`;

  return (
    <li className="flex gap-4 border-t pt-5">
      <PersonAvatar
        name={name}
        photo={student.photo}
        className="h-10 w-10 bg-muted"
      />
      <div className="min-w-0 flex-1 space-y-2 break-words">
        <p className="tabular-nums text-muted-foreground">
          {name}, {formatDate(question.createdAt)}
        </p>
        <h2 className="text-base font-semibold">{question.title}</h2>
        <p className="text-xs text-muted-foreground">
          {editor.lesson(lessonName)}
        </p>
        {question.description && (
          <p className="whitespace-pre-line">{question.description}</p>
        )}
        {answers.length > 0 && (
          <ul className="space-y-2 pt-1">
            {answers.map((answer) => (
              <AnswerItem
                key={`${answer.user.role}-${answer.id}`}
                courseId={courseId}
                questionId={question.id}
                answer={answer}
              />
            ))}
          </ul>
        )}
        {isAnswering ? (
          <AnswerForm
            courseId={courseId}
            questionId={question.id}
            onClose={() => setIsAnswering(false)}
          />
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsAnswering(true)}
          >
            {editor.answer}
          </Button>
        )}
      </div>
    </li>
  );
}
