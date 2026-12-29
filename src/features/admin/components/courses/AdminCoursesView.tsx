"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, SearchX } from "lucide-react";
import { toast } from "sonner";
import { NewCourseDialog } from "@/components/courses/NewCourseDialog";
import { EmptyPanel } from "@/components/EmptyPanel";
import { FilterChips } from "@/components/FilterChips";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { SearchForm } from "@/components/SearchForm";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Button } from "@/components/ui/Button";
import { PaginationBar } from "@/components/ui/PaginationBar";
import { AdminCourseList } from "@/features/admin/components/courses/AdminCourseList";
import {
  COURSE_VIEWS,
  VIEW_QUERIES,
  adminCoursesRoute,
  type AdminCourseFilters,
  type CourseView,
} from "@/features/admin/courseFilters";
import { useLastPage } from "@/hooks/useLastPage";
import { useStaffCoursesQuery } from "@/hooks/useStaffCoursesQuery";
import { useMessages } from "@/i18n/LanguageProvider";

const PAGE_SIZE = 10;

/** The API has no request for a number alone. */
function useCourseCount(view: "inReview" | "edited"): number | undefined {
  const { data } = useStaffCoursesQuery({
    ...VIEW_QUERIES[view],
    pageNum: 0,
    pageSize: 1,
  });
  return data?.totalElements;
}

export function AdminCoursesView({ filters }: { filters: AdminCourseFilters }) {
  const router = useRouter();
  const { admin, course, teach } = useMessages();
  const { view, keyword, pageNum } = filters;
  const [isCreating, setIsCreating] = useState(false);
  const coursesQuery = useStaffCoursesQuery({
    ...VIEW_QUERIES[view],
    keyword,
    pageNum,
    pageSize: PAGE_SIZE,
  });
  const counts: Partial<Record<CourseView, number>> = {
    inReview: useCourseCount("inReview"),
    edited: useCourseCount("edited"),
  };

  const show = (changes: Partial<AdminCourseFilters>) =>
    router.push(adminCoursesRoute({ ...filters, pageNum: 0, ...changes }));

  const isMoving = useLastPage(coursesQuery.data, (lastPage) =>
    adminCoursesRoute({ ...filters, pageNum: lastPage })
  );

  const renderCourses = () => {
    if (coursesQuery.isPending || isMoving) {
      return <ListCardsSkeleton count={4} />;
    }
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
          title={
            keyword ? teach.notFoundTitle : admin.courses.emptyTitles[view]
          }
          text={keyword ? admin.courses.notFoundText : undefined}
        />
      );
    }

    return (
      <>
        <AdminCourseList courses={content} />
        {totalPages > 1 ? (
          <PaginationBar
            pageNum={pageNumber}
            totalPages={totalPages}
            totalElements={totalElements}
            onPageChange={(nextPage) => show({ pageNum: nextPage })}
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
        <h1 className="text-3xl font-bold tracking-tight">
          {admin.menu.courses}
        </h1>
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsCreating(true)}
        >
          <Plus className="h-4 w-4" />
          {teach.newCourse}
        </Button>
      </div>

      <FilterChips
        label={admin.show}
        options={COURSE_VIEWS.map((value) => ({
          value,
          label: admin.courses.views[value],
          count: counts[value],
        }))}
        value={view}
        onChange={(nextView) => show({ view: nextView })}
      />
      <div className="flex">
        <SearchForm
          label={admin.courses.search}
          keyword={keyword}
          onSearch={(nextKeyword) => show({ keyword: nextKeyword })}
        />
      </div>
      {renderCourses()}

      {isCreating && (
        <NewCourseDialog
          onClose={() => setIsCreating(false)}
          onCreated={() => {
            setIsCreating(false);
            toast.success(teach.created);
            // The new course is first among those that are not on sale.
            show({ view: "notOnSale", keyword: "" });
          }}
        />
      )}
    </div>
  );
}
