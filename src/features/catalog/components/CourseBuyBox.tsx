"use client";

import { Award, CircleCheck, List, Video } from "lucide-react";
import { CouponForm } from "@/components/CouponForm";
import { CourseImage } from "@/components/CourseImage";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Price } from "@/components/Price";
import { Button } from "@/components/ui/Button";
import { MainBuyButton } from "@/features/catalog/components/MainBuyButton";
import type { CourseBuying } from "@/features/catalog/hooks/useCourseBuying";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Course } from "@/types/course";
import { formatCurrency, formatTotalDuration } from "@/utils/format";

interface CourseBuyProps {
  course: Course;
  buying: CourseBuying;
}

function CoursePrice({ course, buying }: CourseBuyProps) {
  const messages = useMessages();
  const { state, price, coupon } = buying;

  if (state === "owned") {
    return (
      <p className="flex items-center gap-2 font-semibold">
        <CircleCheck className="h-5 w-5 shrink-0 text-success" />
        {messages.buying.owned}
      </p>
    );
  }

  if (course.free) {
    return <p className="text-2xl font-bold">{messages.common.free}</p>;
  }

  const describeCoupon =
    course.discountedPrice < course.price
      ? messages.buying.promotionWithCoupon
      : messages.buying.withCoupon;

  return (
    <div className="space-y-1">
      <p className="flex flex-wrap items-baseline gap-2.5">
        <Price
          amount={price}
          originalAmount={course.price}
          className="text-3xl font-bold tracking-tight"
        />
      </p>
      {coupon && (
        <p className="text-xs text-muted-foreground">
          {describeCoupon(
            formatCurrency(course.discountedPrice),
            formatCurrency(course.discountedPrice - price)
          )}
        </p>
      )}
    </div>
  );
}

function CourseIncludes({ course }: { course: Course }) {
  const messages = useMessages();
  const { totalDurationCourse, totalLectureCourse } = course;

  if (totalLectureCourse === 0) return null;

  const lessons = messages.course.lessons(totalLectureCourse);
  const quizCount = course.sections
    .flatMap((section) => section.curriculums)
    .filter((item) => item.type === "quiz").length;

  return (
    <ul className="space-y-2.5 border-t pt-5">
      {Boolean(totalDurationCourse) && (
        <li className="flex items-center gap-2.5">
          <Video className="h-[18px] w-[18px] shrink-0" />
          {messages.coursePage.videoLength(
            formatTotalDuration(
              totalDurationCourse,
              messages.course.durationUnits
            )
          )}
        </li>
      )}
      <li className="flex items-center gap-2.5">
        <List className="h-[18px] w-[18px] shrink-0" />
        {quizCount > 0
          ? messages.buying.lessonsWithQuizzes(lessons, quizCount)
          : lessons}
      </li>
      {quizCount > 0 && (
        <li className="flex items-center gap-2.5">
          <Award className="h-[18px] w-[18px] shrink-0" />
          {messages.buying.certificate}
        </li>
      )}
    </ul>
  );
}

export function CourseBuyBox({ course, buying }: CourseBuyProps) {
  const messages = useMessages();
  const { state, coupon, setCoupon, buyNow, retry } = buying;
  const canBuy = state === "buyable" || state === "inCart";

  return (
    <div className="overflow-hidden border-b bg-card text-sm lg:rounded-xl lg:border lg:shadow-sm">
      <div className="relative aspect-video bg-muted">
        <CourseImage
          course={course}
          sizes="(max-width: 1024px) 100vw, 384px"
          priority
        />
      </div>

      <div className="flex flex-col gap-5 p-6">
        <CoursePrice course={course} buying={buying} />

        {state === "failed" && (
          <LoadErrorAlert
            title={messages.buying.statusFailed}
            onRetry={retry}
          />
        )}

        {state !== "failed" && state !== "staff" && (
          <div className="flex flex-col gap-2.5">
            <MainBuyButton course={course} buying={buying} />
            {canBuy && (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={buyNow}
              >
                {messages.buying.buyNow}
              </Button>
            )}
          </div>
        )}

        {canBuy && (
          <div className="space-y-2 border-t pt-5">
            <CouponForm coupon={coupon} onChange={setCoupon} />
          </div>
        )}

        <CourseIncludes course={course} />
      </div>
    </div>
  );
}

/** Below 1024px. It is sticky and not fixed, so it stops above the footer. */
export function CourseBuyBar({ course, buying }: CourseBuyProps) {
  const messages = useMessages();

  return (
    <div className="sticky bottom-0 z-30 flex items-center justify-between gap-4 border-t bg-background px-4 py-3 sm:px-6 lg:hidden">
      {buying.state === "owned" ? (
        <span className="text-sm font-semibold">{messages.buying.owned}</span>
      ) : course.free ? (
        <span className="text-lg font-bold">{messages.common.free}</span>
      ) : (
        <span className="flex flex-col">
          <Price
            amount={buying.price}
            originalAmount={course.price}
            className="text-lg font-bold leading-6"
          />
        </span>
      )}
      <MainBuyButton course={course} buying={buying} />
    </div>
  );
}
