import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/utils/cn";

interface QuizSolutionProps {
  answers: {
    id: number;
    text: string;
    /** Undefined while the solution is still hidden. */
    correct?: boolean;
    reason?: string | null;
  }[];
  chosenIds?: number[];
}

export function QuizSolution({ answers, chosenIds = [] }: QuizSolutionProps) {
  return (
    <ul className="space-y-2">
      {answers.map(({ id, text, correct, reason }) => (
        <li
          key={id}
          className={cn(
            "flex items-start gap-3 rounded-lg border px-4 py-3 text-sm",
            correct && "border-emerald-500 bg-emerald-50 text-emerald-900"
          )}
        >
          {correct ? (
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
              aria-label="Correct answer"
            />
          ) : (
            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
          )}
          <div className="min-w-0 flex-1 space-y-1">
            <p>{text}</p>
            {reason && <p className="text-xs opacity-80">{reason}</p>}
          </div>
          {chosenIds.includes(id) && (
            <span className="shrink-0 text-xs font-medium">Your answer</span>
          )}
        </li>
      ))}
    </ul>
  );
}
