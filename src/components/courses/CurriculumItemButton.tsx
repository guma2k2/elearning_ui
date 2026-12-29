import type { ComponentProps } from "react";
import { CircleHelp, FileText, Video, type LucideIcon } from "lucide-react";
import type { Messages } from "@/i18n/en";
import { useMessages } from "@/i18n/LanguageProvider";
import type { CurriculumItem } from "@/types/course";
import { cn } from "@/utils/cn";
import { formatDuration } from "@/utils/format";

interface ItemSummary {
  icon: LucideIcon;
  text: string;
  /** Students get nothing from it yet. */
  isEmpty?: boolean;
}

function summarize(
  item: CurriculumItem,
  { empty, questionCount, textOnly }: Messages["editor"]
): ItemSummary {
  if (item.type === "quiz") {
    const count = item.questions?.length ?? 0;
    return {
      icon: CircleHelp,
      text: questionCount(count),
      isEmpty: count === 0,
    };
  }
  if (item.videoId) {
    return { icon: Video, text: formatDuration(item.duration ?? 0) };
  }
  return item.lectureDetails
    ? { icon: FileText, text: textOnly }
    : { icon: Video, text: empty, isEmpty: true };
}

interface CurriculumItemButtonProps extends ComponentProps<"button"> {
  item: CurriculumItem;
  /** Such as "2.3". */
  place: string;
  isOpen: boolean;
}

/** Opens a lesson or quiz from the list of a course. */
export function CurriculumItemButton({
  item,
  place,
  isOpen,
  className,
  ...props
}: CurriculumItemButtonProps) {
  const { editor } = useMessages();
  const { icon: Icon, text, isEmpty } = summarize(item, editor);

  return (
    <button
      type="button"
      aria-current={isOpen}
      className={cn(
        "flex w-full items-start gap-3 py-2.5 pr-4 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        isOpen && "bg-accent font-medium ring-1 ring-inset ring-primary",
        className
      )}
      {...props}
    >
      <Icon
        className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
        aria-hidden
      />
      <span className="min-w-0 flex-1 break-words">
        {place} {item.title}
      </span>
      <span
        className={cn(
          "shrink-0 pt-0.5 text-xs font-normal tabular-nums",
          isEmpty ? "text-warning-subtle-foreground" : "text-muted-foreground"
        )}
      >
        {text}
      </span>
    </button>
  );
}
