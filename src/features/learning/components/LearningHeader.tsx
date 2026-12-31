import Link from "next/link";
import { ArrowLeft, PanelRight } from "lucide-react";
import { Progress } from "@/components/ui/Progress";
import { useLearningExit } from "@/features/learning/hooks/useLearningExit";
import { useMessages } from "@/i18n/LanguageProvider";

const HEADER_BUTTON_STYLES =
  "h-10 min-w-10 shrink-0 items-center justify-center gap-2 rounded-md px-2.5 font-medium hover:bg-inverse-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inverse-foreground";

interface LearningHeaderProps {
  title: string;
  /** Left out in the preview. */
  finishedText: string | undefined;
  /** Left out in the preview, and until it is known. */
  progressPercent: number | undefined;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export function LearningHeader({
  title,
  finishedText,
  progressPercent,
  isSidebarOpen,
  onToggleSidebar,
}: LearningHeaderProps) {
  const { learning } = useMessages();
  const exit = useLearningExit();

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 bg-inverse px-3 text-sm text-inverse-foreground lg:px-4">
      <Link
        href={exit.href}
        aria-label={exit.label}
        className={`flex ${HEADER_BUTTON_STYLES}`}
      >
        <ArrowLeft className="h-[18px] w-[18px]" />
      </Link>
      <p className="min-w-0 flex-1 truncate font-semibold">{title}</p>
      {finishedText && (
        <span className="hidden shrink-0 tabular-nums text-inverse-muted lg:block">
          {finishedText}
        </span>
      )}
      {progressPercent !== undefined && (
        <Progress
          value={progressPercent}
          label={learning.progress}
          showValue
          onInverse
          className="w-[132px] shrink-0"
        />
      )}
      <button
        type="button"
        onClick={onToggleSidebar}
        aria-expanded={isSidebarOpen}
        className={`hidden lg:flex ${HEADER_BUTTON_STYLES}`}
      >
        <PanelRight className="h-[18px] w-[18px]" />
        {isSidebarOpen ? learning.hideLessons : learning.showLessons}
      </button>
    </header>
  );
}
