import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Ellipsis, ImageIcon, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminCourse } from "@/types/course";
import { STAGE_BADGES, getCourseStage } from "@/utils/courseStatus";
import { formatCurrency } from "@/utils/format";

const COLUMNS =
  "md:grid-cols-[minmax(0,1fr)_128px_104px_96px_40px] md:gap-4";

/** The list around the rows, with the names of the columns. */
export function CourseRows({ children }: { children: ReactNode }) {
  const { teach } = useMessages();

  return (
    <div>
      <div
        aria-hidden
        className={`hidden border-b pb-2 text-xs text-muted-foreground md:grid ${COLUMNS}`}
      >
        <span>{teach.course}</span>
        <span>{teach.status}</span>
        <span>{teach.price}</span>
        <span>{teach.lastChange}</span>
      </div>
      <ul className="divide-y">{children}</ul>
    </div>
  );
}

interface CourseRowProps {
  course: AdminCourse;
  href: string;
  /** The line below the title. */
  details: string;
  /** What someone has to know or do about this course. */
  note?: { icon: LucideIcon; text: string };
  /** The items of the menu. */
  children: ReactNode;
}

export function CourseRow({
  course,
  href,
  details,
  note,
  children,
}: CourseRowProps) {
  const { common, teach } = useMessages();
  const { formatDate } = useDateFormat();
  const stage = getCourseStage(course);

  return (
    <li
      className={`grid grid-cols-[auto_auto_minmax(0,1fr)_40px] items-center gap-x-3 gap-y-2 py-4 ${COLUMNS}`}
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
              href={href}
              className="rounded-sm hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {course.title}
            </Link>
          </h2>
          <p className="break-words text-xs text-muted-foreground">{details}</p>
          {note && (
            <p className="flex items-start gap-2 text-xs text-warning-subtle-foreground">
              <note.icon className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="min-w-0 whitespace-pre-line break-words">
                {note.text}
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
          {children}
        </DropdownMenu>
      </div>
    </li>
  );
}
