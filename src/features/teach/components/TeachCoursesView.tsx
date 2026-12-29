"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Plus, SearchX } from "lucide-react";
import { toast } from "sonner";
import { EmptyPanel } from "@/components/EmptyPanel";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Button } from "@/components/ui/Button";
import { PaginationBar } from "@/components/ui/PaginationBar";
import { CourseFilterBar } from "@/features/teach/components/CourseFilterBar";
import { CourseList } from "@/features/teach/components/CourseList";
import { NewCourseDialog } from "@/features/teach/components/NewCourseDialog";
import {
  coursesRoute,
  type CourseFilters,
} from "@/features/teach/courseFilters";
import { useStaffCoursesQuery } from "@/hooks/useStaffCoursesQuery";
import { useMessages } from "@/i18n/LanguageProvider";

const PAGE_SIZE = 10;
const NO_FILTERS: CourseFilters = { keyword: "", pageNum: 0 };

export function TeachCoursesView({ filters }: { filters: CourseFilters }) {
  const router = useRouter();
  const { course, teach } = useMessages();
  const [isCreating, setIsCreating] = useState(false);
  const coursesQuery = useStaffCoursesQuery({
    ...filters,
    pageSize: PAGE_SIZE,
  });

  const show = (next: CourseFilters) => router.push(coursesRoute(next));

  const hasNoCourses =
    coursesQuery.data?.totalElements === 0 &&
    !filters.keyword &&
    !filters.status;

  const renderCourses = () => {
    if (coursesQuery.isPending) return <ListCardsSkeleton count={4} />;
    if (coursesQuery.isLoadingError) {
      return (
        <LoadErrorAlert
          title={course.coursesFailed}
          onRetry={coursesQuery.refetch}
        />
      );
    }

    const { content, pageNumber, totalElements, totalPages } =
      coursesQuery.data;
    if (content.length === 0) {
      return (
        <EmptyPanel
          icon={SearchX}
          title={teach.notFoundTitle}
          text={teach.notFoundText}
        >
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => show(NO_FILTERS)}
          >
            {teach.showAll}
          </Button>
        </EmptyPanel>
      );
    }

    return (
      <>
        <CourseList
          courses={content}
          onDeleted={() => {
            // The last course of a page leaves an empty page.
            if (content.length === 1 && filters.pageNum > 0) {
              show({ ...filters, pageNum: filters.pageNum - 1 });
            }
          }}
        />
        {totalPages > 1 ? (
          <PaginationBar
            pageNum={pageNumber}
            totalPages={totalPages}
            totalElements={totalElements}
            onPageChange={(pageNum) => show({ ...filters, pageNum })}
          />
        ) : (
          <p className="tabular-nums text-muted-foreground">
            {course.courses(totalElements)}
          </p>
        )}
      </>
    );
  };

  return (
    <div className="flex flex-col gap-6 pb-8 text-sm">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">{teach.courses}</h1>
        {!hasNoCourses && (
          <Button type="button" onClick={() => setIsCreating(true)}>
            <Plus className="h-4 w-4" />
            {teach.newCourse}
          </Button>
        )}
      </div>

      {hasNoCourses ? (
        <EmptyPanel
          icon={BookOpen}
          title={teach.emptyTitle}
          text={teach.emptyText}
        >
          <Button type="button" size="lg" onClick={() => setIsCreating(true)}>
            {teach.newCourse}
          </Button>
        </EmptyPanel>
      ) : (
        <>
          <CourseFilterBar filters={filters} onChange={show} />
          {renderCourses()}
        </>
      )}

      {isCreating && (
        <NewCourseDialog
          onClose={() => setIsCreating(false)}
          onCreated={() => {
            setIsCreating(false);
            toast.success(teach.created);
            // The new course is first in the list without filters.
            show(NO_FILTERS);
          }}
        />
      )}
    </div>
  );
}
