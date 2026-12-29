import type { ReactNode } from "react";
import { useMessages } from "@/i18n/LanguageProvider";
import { cn } from "@/utils/cn";

interface QuestionTilesProps {
  count: number;
  currentIndex: number;
  /** The last question that can be opened. */
  lastOpenIndex: number;
  isAnswered: (index: number) => boolean;
  onOpen: (index: number) => void;
  disabled?: boolean;
  children?: ReactNode;
}

export function QuestionTiles({
  count,
  currentIndex,
  lastOpenIndex,
  isAnswered,
  onOpen,
  disabled = false,
  children,
}: QuestionTilesProps) {
  const { quiz: texts } = useMessages();

  return (
    <div className="flex flex-wrap items-center gap-2.5 text-sm">
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          onClick={() => onOpen(index)}
          disabled={disabled || index > lastOpenIndex}
          aria-current={index === currentIndex}
          aria-label={
            isAnswered(index)
              ? texts.answeredQuestion(index + 1)
              : texts.question(index + 1)
          }
          className={cn(
            "h-10 w-10 rounded-md border border-input bg-background font-medium tabular-nums hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
            isAnswered(index) &&
              "border-inverse bg-inverse text-inverse-foreground hover:bg-inverse-raised",
            index === currentIndex &&
              "ring-2 ring-primary ring-offset-2 ring-offset-background"
          )}
        >
          {index + 1}
        </button>
      ))}
      {children}
    </div>
  );
}
