"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { FormCardSkeleton } from "@/components/skeletons/FormCardSkeleton";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/Tabs";
import { useAdminCourseDetailQuery } from "@/features/admin/api/adminApi";
import { CourseStatusCard } from "@/features/admin/components/CourseStatusCard";
import { CurriculumTab } from "@/features/admin/components/CurriculumTab";
import { IntendedLearnersTab } from "@/features/admin/components/IntendedLearnersTab";
import { LandingPageTab } from "@/features/admin/components/LandingPageTab";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import { ADMIN_ROUTES, COURSE_STATUS } from "@/utils/constants";

export function CourseEditView({ courseId }: { courseId: number }) {
  const courseQuery = useAdminCourseDetailQuery(courseId);
  const [activeTab, setActiveTab] = useState("landing");

  if (courseQuery.isPending) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-8 w-72" />
        </div>
        <div className="flex gap-6 border-b pb-3">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-24" />
        </div>
        <FormCardSkeleton fields={6} className="max-w-3xl" />
      </div>
    );
  }

  if (courseQuery.isLoadingError) {
    if (getApiErrorCode(courseQuery.error) !== API_ERROR_CODES.COURSE_NOT_FOUND) {
      return (
        <LoadErrorAlert
          title="Unable to load this course."
          onRetry={courseQuery.refetch}
        />
      );
    }
    return (
      <div className="space-y-4 py-12 text-center">
        <h1 className="text-xl font-semibold">Course not found</h1>
        <Button asChild>
          <Link href={ADMIN_ROUTES.COURSES}>Back to courses</Link>
        </Button>
      </div>
    );
  }

  const course = courseQuery.data;
  const readOnly = course.status === COURSE_STATUS.UNDER_REVIEW;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Link
          href={ADMIN_ROUTES.COURSES}
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to courses
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">{course.title}</h1>
      </div>

      <CourseStatusCard course={course} />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList aria-label="Course editor">
          <TabsTrigger value="learners">Intended learners</TabsTrigger>
          <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
          <TabsTrigger value="landing">Landing page</TabsTrigger>
        </TabsList>
        <TabsContent value="learners">
          <IntendedLearnersTab course={course} readOnly={readOnly} />
        </TabsContent>
        <TabsContent value="curriculum">
          <CurriculumTab course={course} readOnly={readOnly} />
        </TabsContent>
        <TabsContent value="landing">
          <LandingPageTab course={course} readOnly={readOnly} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
