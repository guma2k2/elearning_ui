import Image from "next/image";
import Link from "next/link";
import {
  Ban,
  Ellipsis,
  Eye,
  ImageIcon,
  MessageSquare,
  Pencil,
  Send,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DropdownMenu, DropdownMenuItem } from "@/components/ui/DropdownMenu";
import type { CourseAction } from "@/features/teach/api/coursesApi";
import { STAGE_BADGES, getCourseStage } from "@/features/teach/courseStatus";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminCourse } from "@/types/course";
import {
  adminCourseEditRoute,
  adminCourseQuestionsRoute,
  courseLearningRoute,
} from "@/utils/constants";
import { formatCurrency } from "@/utils/format";

/** Shared with the head of the list. */
export const COURSE_ROW_COLUMNS =
  "md:grid-cols-[minmax(0,1fr)_128px_104px_96px_40px] md:gap-4";

interface CourseRowProps {
  course: AdminCourse;
  category: string;
  onAction: (action: CourseAction) => void;
}

export function CourseRow({ course, category, onAction }: CourseRowProps) {
  const { common, teach } = useMessages();
  const { formatDate } = useDateFormat();
  const stage = getCourseStage(course);

  return (
    <li
      className={`grid grid-cols-[auto_auto_minmax(0,1fr)_40px] items-center gap-x-3 gap-y-2 py-4 ${COURSE_ROW_COLUMNS}`}
    >
      <div className="col-span-3 flex min-w-0 items-start gap-3.5 md:col-span-1 md:items-center">
        <div className="relative grid aspect-video w-24 shrink-0 place-items-center overflow-hidden rounded-md bg-muted md:w-28">
          {course.image ? (
            <Image
              src={course.image}
              alt=""
              fill
              sizes="112px"
              className="object-cover"
            />
          ) : (
            <>
              <ImageIcon
                className="h-5 w-5 text-muted-foreground"
                aria-hidden
              />
              <span className="sr-only">{teach.noCover}</span>
            </>
          )}
        </div>
        <div className="min-w-0 space-y-1">
          <h2 className="break-words text-[15px] font-semibold leading-5">
            <Link
              href={adminCourseEditRoute(course.id)}
              className="rounded-sm hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {course.title}
            </Link>
          </h2>
          <p className="text-xs text-muted-foreground">{category}</p>
          {stage === "needsChanges" && (
            <p className="flex items-start gap-2 text-xs text-warning-subtle-foreground">
              <TriangleAlert
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                aria-hidden
              />
              <span className="min-w-0 whitespace-pre-line break-words">
                {course.reason}
              </span>
            </p>
          )}
        </div>
      </div>

      <div>
        <Badge variant={STAGE_BADGES[stage]} className="whitespace-nowrap">
          {teach.stages[stage]}
        </Badge>
      </div>
      <p className="font-medium tabular-nums md:font-normal">
        {course.free ? common.free : formatCurrency(course.price)}
      </p>
      <p className="whitespace-nowrap text-right text-xs tabular-nums text-muted-foreground md:text-left md:text-sm">
        <span className="md:hidden">{teach.changed} </span>
        {formatDate(course.contentUpdatedAt ?? course.updatedAt)}
      </p>

      <div className="col-start-4 row-start-1 self-start md:col-start-auto md:row-start-auto md:self-center">
        <DropdownMenu
          label={teach.actionsFor(course.title)}
          trigger={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={teach.actionsFor(course.title)}
            >
              <Ellipsis className="h-[18px] w-[18px]" />
            </Button>
          }
        >
          <DropdownMenuItem asChild>
            <Link href={adminCourseEditRoute(course.id)}>
              <Pencil className="h-4 w-4" />
              {stage === "inReview" ? teach.open : teach.edit}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={adminCourseQuestionsRoute(course.id)}>
              <MessageSquare className="h-4 w-4" />
              {teach.questions}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link
              href={courseLearningRoute(course.slug)}
              target="_blank"
              prefetch={false}
            >
              <Eye className="h-4 w-4" />
              {teach.preview}
            </Link>
          </DropdownMenuItem>
          {stage === "inReview" && (
            <DropdownMenuItem onClick={() => onAction("cancel")}>
              <Ban className="h-4 w-4" />
              {teach.actions.cancel.confirm}
            </DropdownMenuItem>
          )}
          {stage === "onSale" && (
            <DropdownMenuItem
              destructive
              onClick={() => onAction("stopSelling")}
            >
              <Ban className="h-4 w-4" />
              {teach.actions.stopSelling.confirm}
            </DropdownMenuItem>
          )}
          {(stage === "draft" || stage === "needsChanges") && (
            <>
              <DropdownMenuItem onClick={() => onAction("submit")}>
                <Send className="h-4 w-4" />
                {teach.submitForReview}
              </DropdownMenuItem>
              <DropdownMenuItem destructive onClick={() => onAction("delete")}>
                <Trash2 className="h-4 w-4" />
                {teach.delete}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenu>
      </div>
    </li>
  );
}
