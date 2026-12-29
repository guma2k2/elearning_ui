import { Check, CircleAlert } from "lucide-react";
import { getReadiness } from "@/features/teach/courseReadiness";
import type { EditorPart } from "@/features/teach/editorParts";
import { HIDDEN_BY_OPEN_ITEM } from "@/features/teach/openItem";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminCourse } from "@/types/course";
import { cn } from "@/utils/cn";

interface ReadyListProps {
  course: AdminCourse;
  onOpenPart: (part: EditorPart) => void;
}

export function ReadyList({ course, onOpenPart }: ReadyListProps) {
  const { editor } = useMessages();
  const readiness = getReadiness(course);
  const readyCount = readiness.filter(({ isReady }) => isReady).length;

  return (
    <div className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-1.5",
        HIDDEN_BY_OPEN_ITEM
      )}>
      <p id="ready" className="font-medium tabular-nums">
        {readyCount === readiness.length
          ? editor.allReady
          : editor.ready(readyCount, readiness.length)}
      </p>
      <ul aria-labelledby="ready" className="flex flex-wrap gap-x-2 gap-y-1">
        {readiness.map(({ item, isReady, part }) => {
          const Icon = isReady ? Check : CircleAlert;
          return (
            <li key={item}>
              <button
                type="button"
                onClick={() => onOpenPart(part)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  isReady
                    ? "border-transparent bg-success-subtle text-success-subtle-foreground"
                    : "border-input hover:bg-accent"
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                {!isReady && <span className="sr-only">{editor.missing} </span>}
                {editor.readiness[item]}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
