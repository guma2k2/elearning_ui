import type { Ref } from "react";
import { useMessages } from "@/i18n/LanguageProvider";
import { useIsStudent } from "@/store/authStore";
import type { LearnQuiz } from "@/types/learning";

interface QuizHeaderProps {
  sectionTitle: string;
  quiz: LearnQuiz;
  titleRef?: Ref<HTMLHeadingElement>;
}

export function QuizHeader({ sectionTitle, quiz, titleRef }: QuizHeaderProps) {
  const { quiz: texts } = useMessages();
  const isStudent = useIsStudent();

  return (
    <div className="space-y-1.5 break-words text-sm">
      <p className="text-muted-foreground">{sectionTitle}</p>
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="scroll-mt-24 text-2xl font-bold tracking-tight outline-none"
      >
        {quiz.title}
      </h1>
      {isStudent && (
        <p className="tabular-nums text-muted-foreground">
          {texts.passScore}{" "}
          {typeof quiz.bestScore === "number" &&
            texts.bestScore(quiz.bestScore)}
        </p>
      )}
      {quiz.description && (
        <p className="whitespace-pre-line">{quiz.description}</p>
      )}
    </div>
  );
}
