import { CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useFinishLectureMutation } from "@/features/learning/api/learningApi";
import { useIsStudent } from "@/store/authStore";
import type { LearnItem } from "@/types/learning";

interface LessonToolbarProps {
  slug: string;
  sectionTitle: string;
  item: LearnItem;
  previousItem: LearnItem | undefined;
  nextItem: LearnItem | undefined;
  onSelect: (item: LearnItem) => void;
}

export function LessonToolbar({
  slug,
  sectionTitle,
  item,
  previousItem,
  nextItem,
  onSelect,
}: LessonToolbarProps) {
  const isStudent = useIsStudent();
  const finishMutation = useFinishLectureMutation(slug);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-card px-4 py-3 sm:px-6">
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{sectionTitle}</p>
        <h2 className="truncate text-base font-semibold">{item.title}</h2>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {item.finished ? (
          <span className="inline-flex items-center gap-1.5 px-2 text-sm font-medium text-success-subtle-foreground">
            <CheckCircle2 className="h-4 w-4 text-success" />
            Completed
          </span>
        ) : (
          isStudent &&
          item.type === "lecture" &&
          !item.videoId && (
            <Button
              type="button"
              size="sm"
              onClick={() => finishMutation.mutate(item.id)}
              disabled={finishMutation.isPending}
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark complete
            </Button>
          )
        )}
        <Button
          type="button"
          size="icon"
          variant="outline"
          disabled={!previousItem}
          onClick={() => previousItem && onSelect(previousItem)}
          aria-label="Previous lesson"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="outline"
          disabled={!nextItem}
          onClick={() => nextItem && onSelect(nextItem)}
          aria-label="Next lesson"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
