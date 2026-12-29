import { useState } from "react";
import { toast } from "sonner";
import { PostForm } from "@/components/PostForm";
import { useSaveAnswerMutation } from "@/features/teach/api/questionsApi";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AnswerLecture } from "@/types/learning";

const MAX_ANSWER_LENGTH = 5000;

interface AnswerFormProps {
  courseId: number;
  questionId: number;
  /** Left out for a new answer. */
  answer?: AnswerLecture;
  onClose: () => void;
}

export function AnswerForm({
  courseId,
  questionId,
  answer,
  onClose,
}: AnswerFormProps) {
  const { editor, questions } = useMessages();
  const saveMutation = useSaveAnswerMutation(courseId);
  const savedContent = answer?.content ?? "";
  const [content, setContent] = useState(savedContent);
  useUnsavedChanges(content === savedContent ? null : questions.yourAnswer);

  return (
    <PostForm
      label={questions.yourAnswer}
      submitLabel={answer ? editor.saveAnswer : editor.postAnswer}
      maxLength={MAX_ANSWER_LENGTH}
      defaultContent={savedContent}
      isPending={saveMutation.isPending}
      error={saveMutation.error}
      onContentInput={setContent}
      onSubmit={(newContent) =>
        saveMutation.mutate(
          { questionId, answerId: answer?.id, content: newContent },
          {
            onSuccess: () => {
              toast.success(
                answer ? editor.answerSaved : questions.answerPosted
              );
              onClose();
            },
          }
        )
      }
      onCancel={onClose}
    />
  );
}
