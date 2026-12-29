import { CircleHelp, FileText, Video, type LucideIcon } from "lucide-react";
import { DragHandle } from "@/features/teach/components/editor/DragHandle";
import { getItemKey } from "@/features/teach/contentOrder";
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

interface ItemRowProps {
  item: CurriculumItem;
  /** Such as "2.3". */
  place: string;
  isOpen: boolean;
  isHeld: boolean;
  canMove: boolean;
  onOpen: () => void;
}

export function ItemRow({
  item,
  place,
  isOpen,
  isHeld,
  canMove,
  onOpen,
}: ItemRowProps) {
  const { editor } = useMessages();
  const { icon: Icon, text, isEmpty } = summarize(item, editor);
  const key = getItemKey(item);

  return (
    <li
      data-drag-key={key}
      className={cn("relative", isHeld && "z-2 shadow-lg")}
    >
      {canMove && <DragHandle />}
      <button
        type="button"
        id={key}
        data-drag-area
        aria-current={isOpen}
        onClick={onOpen}
        className={cn(
          "flex w-full select-none items-start gap-3 py-2.5 pl-9 pr-4 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
          isOpen && "bg-accent font-medium",
          (isOpen || isHeld) && "ring-1 ring-inset ring-primary",
          isHeld && "bg-accent"
        )}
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
    </li>
  );
}
