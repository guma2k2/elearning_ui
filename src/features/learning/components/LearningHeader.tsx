import Link from "next/link";
import { ArrowLeft, PanelRightClose, PanelRightOpen } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/utils/constants";

interface LearningHeaderProps {
  title: string;
  progressPercent: number;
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
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b bg-slate-900 px-4 text-slate-50">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="text-slate-100 hover:bg-slate-800 hover:text-white"
          asChild
        >
          <Link href={ROUTES.MY_LEARNING} aria-label="Back to My Learning">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="truncate text-sm font-semibold sm:text-base">
          {title}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <div className="hidden items-center gap-2 sm:flex">
          <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-indigo-400 transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs text-slate-300">
            {progressPercent}% complete
          </span>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="text-slate-100 hover:bg-slate-800 hover:text-white"
          onClick={onToggleSidebar}
          aria-label="Toggle curriculum sidebar"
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
