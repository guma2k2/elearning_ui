import { CheckCircle2, Circle, HelpCircle, Video } from "lucide-react";
import { getItemKey } from "@/features/learning/itemKey";
import type { LearnItem, LearnSection } from "@/types/learning";
import { cn } from "@/utils/cn";

interface LessonSidebarProps {
  sections: LearnSection[];
  activeKey: string | null;
  onSelect: (item: LearnItem) => void;
}

export function LessonSidebar({
  sections,
  activeKey,
  onSelect,
}: LessonSidebarProps) {
  return (
    <aside className="w-full shrink-0 border-t bg-card lg:w-80 lg:border-l lg:border-t-0 xl:w-96">
      <div className="border-b px-4 py-3 font-semibold">
        Course content
      </div>
      <div className="max-h-[calc(100vh-7.5rem)] divide-y overflow-y-auto">
        {sections.map((section) => (
          <div key={section.id}>
            <div className="bg-muted/40 px-4 py-2.5 text-sm font-semibold">
              {section.title}
            </div>
            <ul className="divide-y">
              {section.curriculums.map((item) => {
                const key = getItemKey(item);
                const isActive = activeKey === key;
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => onSelect(item)}
                      aria-current={isActive}
                      className={cn(
                        "flex w-full items-start gap-2.5 px-4 py-3 text-left text-sm transition-colors hover:bg-muted/50",
                        isActive && "bg-accent font-medium text-primary"
                      )}
                    >
                      {item.finished ? (
                        <CheckCircle2
                          role="img"
                          aria-label="Completed"
                          className="mt-0.5 h-4 w-4 shrink-0 text-success"
                        />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                      )}
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="line-clamp-2">{item.title}</p>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          {item.type === "lecture" ? (
                            <>
                              <Video className="h-3 w-3" />
                              <span>{item.formattedDuration}</span>
                            </>
                          ) : (
                            <>
                              <HelpCircle className="h-3 w-3" />
                              <span>Quiz</span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  );
}
