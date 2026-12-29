"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { CourseImage } from "@/components/CourseImage";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { useMessages } from "@/i18n/LanguageProvider";
import type { LearningCourseItem } from "@/types/cart";
import { ROUTES, courseLearningRoute } from "@/utils/constants";
import { cn } from "@/utils/cn";

const MAX_OTHER_COURSES = 4;

function ContinueCard({ item }: { item: LearningCourseItem }) {
  const { home } = useMessages();
  const { course, percentFinished } = item;

  return (
    <div className="flex flex-col justify-between gap-6 rounded-xl bg-inverse p-5 text-inverse-foreground sm:p-6 lg:p-8">
      <div className="grid items-center gap-5 sm:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-7">
        <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
          <CourseImage
            course={course}
            sizes="(max-width: 640px) 100vw, 264px"
          />
        </div>
        <div className="flex min-w-0 flex-col gap-2 text-sm text-inverse-muted">
          <p>{home.continueTitle}</p>
          <h1 className="text-balance break-words text-3xl font-bold tracking-tight text-inverse-foreground">
            {course.title}
          </h1>
          <p>{course.createdBy}</p>
        </div>
      </div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <Progress
          value={percentFinished}
          label={home.progressIn(course.title)}
          showValue
          onInverse
          className="flex-1 sm:max-w-sm"
        />
        <Button
          size="lg"
          className="focus-visible:ring-inverse-foreground focus-visible:ring-offset-inverse"
          asChild
        >
          <Link href={courseLearningRoute(course.slug)}>
            <Play className="h-4 w-4" />
            {home.continueButton}
          </Link>
        </Button>
      </div>
    </div>
  );
}

interface HomeLearningProps {
  /** The last used course comes first. */
  items: LearningCourseItem[];
}

/** The start of the home page for students with courses. */
export function HomeLearning({ items }: HomeLearningProps) {
  const { header, home } = useMessages();
  const current = items.find((item) => item.percentFinished < 100);
  const others = items
    .filter((item) => item !== current)
    .slice(0, MAX_OTHER_COURSES);
  const OthersHeading = current ? "h2" : "h1";

  return (
    <section
      aria-label={header.myLearning}
      className={cn(
        "grid gap-4",
        current &&
          others.length > 0 &&
          "lg:grid-cols-[minmax(0,1fr)_392px]"
      )}
    >
      {current && <ContinueCard item={current} />}

      {others.length > 0 && (
        <div className="min-w-0 rounded-xl border px-5 pb-2 pt-5 text-sm">
          <div className="flex items-center justify-between gap-4 pb-2">
            <OthersHeading className="text-base font-semibold">
              {home.otherCourses}
            </OthersHeading>
            <Button variant="link" size="sm" className="px-0" asChild>
              <Link href={ROUTES.MY_LEARNING}>{header.myLearning}</Link>
            </Button>
          </div>
          <ul className="divide-y border-t">
            {others.map(({ id, course, percentFinished }) => (
              <li key={id}>
                <Link
                  href={courseLearningRoute(course.slug)}
                  className="group flex items-center gap-3.5 rounded-md py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="relative h-[45px] w-20 shrink-0 overflow-hidden rounded-md bg-muted">
                    <CourseImage course={course} sizes="80px" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="truncate font-semibold group-hover:text-primary">
                      {course.title}
                    </p>
                    {percentFinished === 100 ? (
                      <Badge variant="success">{home.completed}</Badge>
                    ) : (
                      <Progress
                        value={percentFinished}
                        label={home.progressIn(course.title)}
                        showValue
                      />
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
