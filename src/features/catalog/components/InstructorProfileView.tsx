"use client";

import Image from "next/image";
import Link from "next/link";
import { BookOpen, MessageSquare, Star, Users } from "lucide-react";
import { CourseCard } from "@/components/CourseCard";
import { CardGridSkeleton } from "@/components/skeletons/CardGridSkeleton";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { useInstructorProfileQuery } from "@/features/catalog/api/catalogApi";
import { getApiErrorMessage } from "@/types/api";
import { ROUTES } from "@/utils/constants";

interface InstructorProfileViewProps {
  instructorId: number;
}

export function InstructorProfileView({
  instructorId,
}: InstructorProfileViewProps) {
  const profileQuery = useInstructorProfileQuery(instructorId);

  if (profileQuery.isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col-reverse items-start justify-between gap-8 rounded-2xl border bg-card p-6 sm:flex-row sm:items-center sm:p-10">
          <div className="w-full max-w-xl space-y-4">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-9 w-64" />
            <Skeleton className="h-5 w-4/5" />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[1, 2, 3, 4].map((idx) => (
                <Skeleton key={idx} className="h-20 rounded-xl" />
              ))}
            </div>
          </div>
          <Skeleton className="h-36 w-36 shrink-0 rounded-full sm:h-44 sm:w-44" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-8 w-56" />
          <CardGridSkeleton count={4} />
        </div>
      </div>
    );
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">Instructor not found</h1>
        <p className="text-sm text-muted-foreground">
          {getApiErrorMessage(
            profileQuery.error,
            "Unable to load instructor profile."
          )}
        </p>
        <Button asChild>
          <Link href={ROUTES.HOME}>Back to home</Link>
        </Button>
      </div>
    );
  }

  const instructor = profileQuery.data;
  const avatarSrc =
    instructor.photo ||
    "https://img-b.udemycdn.com/user/200_H/216606612_e1ed_2.jpg";

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <section className="flex flex-col-reverse items-start justify-between gap-8 rounded-2xl border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:p-10">
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Instructor
            </p>
            <h1 className="text-3xl font-bold tracking-tight">
              {instructor.fullName}
            </h1>
            {instructor.headline && (
              <p className="text-base text-muted-foreground">
                {instructor.headline}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Users className="h-3.5 w-3.5" />
                  Students
                </div>
                <p className="mt-1 text-xl font-bold">
                  {instructor.numberOfStudent}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MessageSquare className="h-3.5 w-3.5" />
                  Reviews
                </div>
                <p className="mt-1 text-xl font-bold">
                  {instructor.numberOfReview}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <BookOpen className="h-3.5 w-3.5" />
                  Courses
                </div>
                <p className="mt-1 text-xl font-bold">
                  {instructor.numberOfCourse}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Star className="h-3.5 w-3.5 text-amber-500" />
                  Rating
                </div>
                <p className="mt-1 text-xl font-bold">
                  {instructor.averageRating.toFixed(1)}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="relative h-36 w-36 shrink-0 overflow-hidden rounded-full border-4 border-muted bg-muted sm:h-44 sm:w-44">
          <Image
            src={avatarSrc}
            alt={instructor.fullName}
            fill
            sizes="176px"
            className="object-cover"
            priority
          />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight">
          Courses by {instructor.fullName}
        </h2>
        {!instructor.courses || instructor.courses.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            This instructor has not published any courses yet.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {instructor.courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
