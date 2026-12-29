import Link from "next/link";
import { ArrowLeft, PanelRightClose, PanelRightOpen } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { ROUTES } from "@/utils/constants";

interface LearningHeaderProps {
  title: string;
  /** Left out in the preview, and until it is known. */
  progressPercent: number | undefined;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export function LearningHeader({
  title,
  progressPercent,
  isSidebarOpen,
  onToggleSidebar,
}: LearningHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b bg-inverse px-4 text-inverse-foreground">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="hover:bg-inverse-raised hover:text-inverse-foreground"
          asChild
        >
          <Link href={ROUTES.MY_LEARNING} aria-label="Back to My learning">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="truncate text-sm font-semibold sm:text-base">
          {title}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {progressPercent !== undefined && (
          <Progress
            value={progressPercent}
            label="Course progress"
            showValue
            onInverse
            className="hidden w-36 sm:flex"
          />
        )}

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="hover:bg-inverse-raised hover:text-inverse-foreground"
          onClick={onToggleSidebar}
          aria-label="Course content"
          aria-expanded={isSidebarOpen}
        >
          {isSidebarOpen ? (
            <PanelRightClose className="h-4 w-4" />
          ) : (
            <PanelRightOpen className="h-4 w-4" />
          )}
        </Button>
      </div>
    </header>
  );
}
