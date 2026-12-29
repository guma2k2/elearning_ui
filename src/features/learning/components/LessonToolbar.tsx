import { ChevronLeft, ChevronRight, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useFinishLectureMutation } from "@/features/learning/api/learningApi";
import type { NumberedLesson } from "@/features/learning/numberedSections";
import { useMessages } from "@/i18n/LanguageProvider";
import { useIsStudent } from "@/store/authStore";
import type { LearnItem } from "@/types/learning";

interface LessonToolbarProps {
  slug: string;
  sectionTitle: string;
  lesson: NumberedLesson;
  previousItem: LearnItem | undefined;
  nextItem: LearnItem | undefined;
  onSelect: (item: LearnItem) => void;
}

export function LessonToolbar({
  slug,
  sectionTitle,
  lesson: { item, number },
  previousItem,
  nextItem,
  onSelect,
}: LessonToolbarProps) {
  const { learning } = useMessages();
  const isStudent = useIsStudent();
  const finishMutation = useFinishLectureMutation(slug);
  const isVideo = item.type === "lecture" && Boolean(item.videoId);

  return (
    <div className="border-b">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-4 gap-y-3 p-4 text-sm sm:px-6">
        <div className="min-w-0 flex-[1_1_260px]">
          {isVideo ? (
            <>
              <p className="break-words text-muted-foreground">
                {sectionTitle}
              </p>
              <h1 className="break-words text-lg font-semibold">
                {number} {item.title}
              </h1>
            </>
          ) : (
            <p className="tabular-nums text-muted-foreground">
              {learning.lessonNumber(number)}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isStudent && item.finished && (
            <span className="inline-flex h-10 items-center gap-2 px-2 font-medium">
              <CircleCheck className="h-[18px] w-[18px] text-success" />
              {learning.done}
            </span>
          )}
          {isStudent &&
            item.type === "lecture" &&
            !isVideo &&
            !item.finished && (
              <Button
                type="button"
                onClick={() => finishMutation.mutate(item.id)}
                disabled={
                  finishMutation.isPending &&
                  finishMutation.variables === item.id
                }
              >
                {learning.markComplete}
              </Button>
            )}
          <Button
            type="button"
            variant="outline"
            disabled={!previousItem}
            onClick={() => previousItem && onSelect(previousItem)}
          >
            <ChevronLeft className="h-4 w-4" />
            {learning.previous}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!nextItem}
            onClick={() => nextItem && onSelect(nextItem)}
          >
            {learning.nextLesson}
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
