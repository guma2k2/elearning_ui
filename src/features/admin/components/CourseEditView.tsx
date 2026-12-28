"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { FormCardSkeleton } from "@/components/skeletons/FormCardSkeleton";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAdminCourseDetailQuery } from "@/features/admin/api/adminApi";
import { CourseStatusCard } from "@/features/admin/components/CourseStatusCard";
import { CurriculumTab } from "@/features/admin/components/CurriculumTab";
import { IntendedLearnersTab } from "@/features/admin/components/IntendedLearnersTab";
import { LandingPageTab } from "@/features/admin/components/LandingPageTab";
import { ADMIN_ROUTES, COURSE_STATUS } from "@/utils/constants";

const TABS = [
  { id: "learners", label: "Intended Learners" },
  { id: "curriculum", label: "Curriculum" },
  { id: "landing", label: "Landing Page" },
] as const;

export function CourseEditView({ courseId }: { courseId: number }) {
  const courseQuery = useAdminCourseDetailQuery(courseId);
  const [activeTab, setActiveTab] =
    useState<(typeof TABS)[number]["id"]>("landing");

  if (courseQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-8 w-72" />
        </div>
        <div className="flex gap-2 border-b pb-3">
          <Skeleton className="h-8 w-36 rounded-md" />
          <Skeleton className="h-8 w-28 rounded-md" />
          <Skeleton className="h-8 w-28 rounded-md" />
        </div>
        <FormCardSkeleton fields={6} className="max-w-3xl" />
      </div>
    );
  }

  if (!courseQuery.data) {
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

      <div className="flex flex-wrap gap-2 border-b pb-3">
        {TABS.map((tab) => (
          <Button
            key={tab.id}
            type="button"
            size="sm"
            variant={activeTab === tab.id ? "default" : "ghost"}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {activeTab === "learners" && (
        <IntendedLearnersTab course={course} readOnly={readOnly} />
      )}
      {activeTab === "curriculum" && (
        <CurriculumTab course={course} readOnly={readOnly} />
      )}
      {activeTab === "landing" && (
        <LandingPageTab course={course} readOnly={readOnly} />
      )}
    </div>
  );
}
