import { useState } from "react";
import { Pencil, TriangleAlert } from "lucide-react";
import { CourseActionDialog } from "@/components/courses/CourseActionDialog";
import { CourseRow, CourseRows } from "@/components/courses/CourseRow";
import {
  AdminCourseMenu,
  type AdminCourseAction,
} from "@/features/admin/components/courses/AdminCourseMenu";
import { RefuseCourseDialog } from "@/features/admin/components/courses/RefuseCourseDialog";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useParentCategoriesQuery } from "@/hooks/useParentCategoriesQuery";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminCourse } from "@/types/course";
import { getCategoryName } from "@/utils/categoryOptions";
import { COURSE_STATUS, adminCourseCheckRoute } from "@/utils/constants";
import { wasEditedAfterReview } from "@/utils/courseStatus";

interface ChosenAction {
  course: AdminCourse;
  action: AdminCourseAction;
}

export function AdminCourseList({
  courses,
}: {
  courses: readonly AdminCourse[];
}) {
  const { admin } = useMessages();
  const { formatDate } = useDateFormat();
  const { data: categories = [] } = useParentCategoriesQuery();
  const [chosen, setChosen] = useState<ChosenAction | null>(null);
  const close = () => setChosen(null);

  const getNote = (course: AdminCourse) => {
    if (course.reason) return { icon: TriangleAlert, text: course.reason };
    if (
      course.status === COURSE_STATUS.PUBLISHED &&
      course.contentUpdatedAt &&
      wasEditedAfterReview(course)
    ) {
      return {
        icon: Pencil,
        text: admin.courses.editedOn(formatDate(course.contentUpdatedAt)),
      };
    }
  };

  return (
    <>
      <CourseRows>
        {courses.map((course) => (
          <CourseRow
            key={course.id}
            course={course}
            href={adminCourseCheckRoute(course.id)}
            details={admin.courses.by(
              getCategoryName(course, categories),
              course.createdBy
            )}
            note={getNote(course)}
          >
            <AdminCourseMenu
              course={course}
              onAction={(action) => setChosen({ course, action })}
            />
          </CourseRow>
        ))}
      </CourseRows>

      {chosen?.action === "takeOffSale" && (
        <RefuseCourseDialog
          course={chosen.course}
          action="takeOffSale"
          onClose={close}
        />
      )}
      {chosen && chosen.action !== "takeOffSale" && (
        <CourseActionDialog
          courseId={chosen.course.id}
          action={chosen.action}
          onClose={close}
        />
      )}
    </>
  );
}
