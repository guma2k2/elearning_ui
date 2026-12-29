import type { ReactNode } from "react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Alert } from "@/components/ui/Alert";
import type { LinkedQuestion } from "@/hooks/useLinkedQuestion";
import { useMessages } from "@/i18n/LanguageProvider";
import type { QuestionLecture } from "@/types/learning";

interface LinkedQuestionPanelProps {
  linked: LinkedQuestion;
  /** Renders the question as a list item. */
  children: (question: QuestionLecture) => ReactNode;
}

/** The question that someone opened by its address, before the others. */
export function LinkedQuestionPanel({
  linked,
  children,
}: LinkedQuestionPanelProps) {
  const { apiErrors, questions: texts } = useMessages();

  switch (linked.status) {
    case "loading":
      return <ListCardsSkeleton count={1} />;
    case "gone":
      return <Alert title={apiErrors.question_lecture_not_found} />;
    case "failed":
      return (
        <LoadErrorAlert title={texts.linkedFailed} onRetry={linked.retry} />
      );
    case "found":
      return (
        <section
          aria-label={texts.linked}
          className="space-y-3 rounded-xl border border-primary p-4 sm:p-5"
        >
          <p className="text-sm font-semibold text-primary">{texts.linked}</p>
          <ul className="[&>li]:border-t-0 [&>li]:pt-0">
            {children(linked.question)}
          </ul>
        </section>
      );
  }
}
