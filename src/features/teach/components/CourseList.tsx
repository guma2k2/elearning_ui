import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  useCourseActionMutation,
  type CourseAction,
} from "@/features/teach/api/coursesApi";
import { toCategoryOptions } from "@/features/teach/categoryOptions";
import {
  COURSE_ROW_COLUMNS,
  CourseRow,
} from "@/features/teach/components/CourseRow";
import { useParentCategoriesQuery } from "@/hooks/useParentCategoriesQuery";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { AdminCourse } from "@/types/course";

interface ChosenAction {
  course: AdminCourse;
  action: CourseAction;
}

interface CourseListProps {
  courses: readonly AdminCourse[];
  onDeleted: () => void;
}

export function CourseList({ courses, onDeleted }: CourseListProps) {
  const { apiErrors, teach } = useMessages();
  const categoriesQuery = useParentCategoriesQuery();
  const actionMutation = useCourseActionMutation();
  const [chosen, setChosen] = useState<ChosenAction | null>(null);

  const categories = toCategoryOptions(categoriesQuery.data ?? []);
  // A hidden category is only in the breadcrumb, with "-" in front of it.
  const getCategory = ({ categoryId, breadcrumb }: AdminCourse) =>
    categories.find(({ value }) => value === String(categoryId))?.label ??
    breadcrumb.replace(/^-/, "");

  const handleConfirm = ({ course, action }: ChosenAction) =>
    actionMutation.mutate(
      { courseId: course.id, action },
      {
        onSuccess: () => {
          toast.success(teach.actions[action].done);
          setChosen(null);
          if (action === "delete") onDeleted();
        },
      }
    );

  return (
    <>
      <div>
        <div
          aria-hidden
          className={`hidden border-b pb-2 text-xs text-muted-foreground md:grid ${COURSE_ROW_COLUMNS}`}
        >
          <span>{teach.course}</span>
          <span>{teach.status}</span>
          <span>{teach.price}</span>
          <span>{teach.lastChange}</span>
        </div>
        <ul className="divide-y">
          {courses.map((course) => (
            <CourseRow
              key={course.id}
              course={course}
              category={getCategory(course)}
              onAction={(action) => {
                actionMutation.reset();
                setChosen({ course, action });
              }}
            />
          ))}
        </ul>
      </div>

      {chosen && (
        <ConfirmDialog
          open
          onOpenChange={() => setChosen(null)}
          title={teach.actions[chosen.action].title}
          description={teach.actions[chosen.action].text}
          confirmLabel={teach.actions[chosen.action].confirm}
          destructive={
            chosen.action === "stopSelling" || chosen.action === "delete"
          }
          isPending={actionMutation.isPending}
          error={
            actionMutation.isError
              ? getApiErrorMessage(
                  actionMutation.error,
                  teach.tryLater,
                  apiErrors
                )
              : undefined
          }
          onConfirm={() => handleConfirm(chosen)}
        />
      )}
    </>
  );
}
