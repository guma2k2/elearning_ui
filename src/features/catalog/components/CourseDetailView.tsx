"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, User } from "lucide-react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { DetailLayoutSkeleton } from "@/components/skeletons/DetailLayoutSkeleton";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { useCourseDetailQuery } from "@/features/catalog/api/catalogApi";
import { CourseCurriculum } from "@/features/catalog/components/CourseCurriculum";
import { CourseHero } from "@/features/catalog/components/CourseHero";
import { CoursePurchaseCard } from "@/features/catalog/components/CoursePurchaseCard";
import { CourseReviews } from "@/features/catalog/components/CourseReviews";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import { ROUTES } from "@/utils/constants";

interface CourseDetailViewProps {
  courseId: number;
}

export function CourseDetailView({ courseId }: CourseDetailViewProps) {
  const courseQuery = useCourseDetailQuery(courseId);

  if (courseQuery.isPending) {
    return <DetailLayoutSkeleton showDarkHero />;
  }

  if (courseQuery.isLoadingError) {
    if (getApiErrorCode(courseQuery.error) !== API_ERROR_CODES.COURSE_NOT_FOUND) {
      return (
        <div className="mx-auto max-w-3xl px-4 py-20">
          <LoadErrorAlert
            title="Unable to load this course."
            onRetry={courseQuery.refetch}
          />
        </div>
      );
    }
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">Course not found</h1>
        <p className="text-sm text-muted-foreground">
          {getApiErrorMessage(courseQuery.error)}
        </p>
        <Button asChild>
          <Link href={ROUTES.HOME}>Back to home</Link>
        </Button>
      </div>
    );
  }

  const course = courseQuery.data;

  return (
    <div>
      <CourseHero course={course} />

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div className="space-y-10 lg:col-span-2">
          {course.objectives && course.objectives.length > 0 && (
            <Card>
              <CardContent className="space-y-4 p-6">
                <h2 className="text-xl font-bold">What you&apos;ll learn</h2>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {course.objectives.map((objective, index) => (
                    <li
                      key={`${objective}-${index}`}
                      className="flex items-start gap-2.5 text-sm"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{objective}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {course.sections && course.sections.length > 0 && (
            <CourseCurriculum course={course} />
          )}

          {course.requirements && course.requirements.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xl font-bold">Requirements</h2>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                {course.requirements.map((req, index) => (
                  <li key={`${req}-${index}`}>{req}</li>
                ))}
              </ul>
            </section>
          )}

          {course.description && (
            <section className="space-y-3">
              <h2 className="text-xl font-bold">Description</h2>
              <div className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {course.description}
              </div>
            </section>
          )}

          {course.targetAudiences && course.targetAudiences.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xl font-bold">Who this course is for</h2>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                {course.targetAudiences.map((audience, index) => (
                  <li key={`${audience}-${index}`}>{audience}</li>
                ))}
              </ul>
            </section>
          )}

          {course.user && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold">Instructor</h2>
              <Card>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted">
                    {course.user.photo ? (
                      <Image
                        src={course.user.photo}
                        alt={course.user.fullName}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <User className="h-8 w-8 text-muted-foreground" />
                    )}
                  </div>
                  <p className="text-lg font-semibold">
                    {course.user.fullName}
                  </p>
                </CardContent>
              </Card>
            </section>
          )}

          <CourseReviews courseId={course.id} />
        </div>

        <aside className="lg:col-span-1">
          <CoursePurchaseCard course={course} />
        </aside>
      </div>
    </div>
  );
}
