"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SearchX } from "lucide-react";
import { CoursePartNav } from "@/components/courses/CoursePartNav";
import { EmptyPanel } from "@/components/EmptyPanel";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { CourseSkeleton } from "@/components/skeletons/CourseSkeleton";
import { Button } from "@/components/ui/Button";
import { useCheckedCourseQuery } from "@/features/admin/api/coursesApi";
import { CheckContent } from "@/features/admin/components/review/CheckContent";
import { CheckCoursePage } from "@/features/admin/components/review/CheckCoursePage";
import { CheckHead } from "@/features/admin/components/review/CheckHead";
import {
  CHECK_PARTS,
  checkPartHref,
  findCheckPart,
  findCheckedItem,
  getCheckedItems,
} from "@/features/admin/courseCheck";
import { useMessages } from "@/i18n/LanguageProvider";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import type { AdminCourse } from "@/types/course";
import { ADMIN_ROUTES } from "@/utils/constants";

function LoadedCourse({ course }: { course: AdminCourse }) {
  const { editor } = useMessages();
  const searchParams = useSearchParams();
  const openPart = findCheckPart(searchParams);
  const items = getCheckedItems(course);
  const chosenItem = findCheckedItem(items, searchParams);

  return (
    <div className="flex flex-col gap-3 pb-8 text-sm">
      <CheckHead
        course={course}
        itemCount={items.length}
        isItemOpen={chosenItem !== undefined}
      />
      <CoursePartNav
        parts={CHECK_PARTS.map((part) => ({
          value: part,
          label: editor.parts[part],
          href: checkPartHref(part),
        }))}
        openPart={openPart}
        onOpen={(part) =>
          window.history.pushState(null, "", checkPartHref(part))
        }
        className={chosenItem && "max-lg:hidden"}
      />
      <section aria-label={editor.parts[openPart]} className="pt-3">
        {openPart === "content" ? (
          <CheckContent
            course={course}
            items={items}
            chosenItem={chosenItem}
          />
        ) : (
          <CheckCoursePage course={course} />
        )}
      </section>
    </div>
  );
}

/** Where an admin reads a whole course before it goes on sale. */
export function CourseCheckView({ courseId }: { courseId: number }) {
  const { editor } = useMessages();
  const { data, error, isPending, refetch } = useCheckedCourseQuery(courseId);

  if (isPending) return <CourseSkeleton />;
  if (getApiErrorCode(error) === API_ERROR_CODES.COURSE_NOT_FOUND) {
    return (
      <EmptyPanel icon={SearchX} title={editor.notFoundTitle}>
        <Button asChild>
          <Link href={ADMIN_ROUTES.COURSES}>{editor.backToCourses}</Link>
        </Button>
      </EmptyPanel>
    );
  }
  if (!data) {
    return <LoadErrorAlert title={editor.loadFailed} onRetry={refetch} />;
  }
  return <LoadedCourse course={data} />;
}
