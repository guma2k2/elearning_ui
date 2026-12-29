import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { CourseActionDialog } from "@/components/courses/CourseActionDialog";
import { CourseRow, CourseRows } from "@/components/courses/CourseRow";
import { CourseMenu } from "@/features/teach/components/CourseMenu";
import { useParentCategoriesQuery } from "@/hooks/useParentCategoriesQuery";
import type { CourseAction } from "@/hooks/useStaffCourseMutations";
import type { AdminCourse } from "@/types/course";
import { getCategoryName } from "@/utils/categoryOptions";
import { adminCourseEditRoute } from "@/utils/constants";
import { getCourseStage } from "@/utils/courseStatus";

interface ChosenAction {
  courseId: number;
  action: CourseAction;
}

interface CourseListProps {
  courses: readonly AdminCourse[];
  onDeleted: () => void;
}

export function CourseList({ courses, onDeleted }: CourseListProps) {
  const { data: categories = [] } = useParentCategoriesQuery();
  const [chosen, setChosen] = useState<ChosenAction | null>(null);

  return (
    <>
      <CourseRows>
        {courses.map((course) => (
          <CourseRow
            key={course.id}
            course={course}
            href={adminCourseEditRoute(course.id)}
            details={getCategoryName(course, categories)}
            note={
              getCourseStage(course) === "needsChanges" && course.reason
                ? { icon: TriangleAlert, text: course.reason }
                : undefined
            }
          >
            <CourseMenu
              course={course}
              onAction={(action) => setChosen({ courseId: course.id, action })}
            />
          </CourseRow>
        ))}
      </CourseRows>

      {chosen && (
        <CourseActionDialog
          {...chosen}
          onClose={() => setChosen(null)}
          onDone={chosen.action === "delete" ? onDeleted : undefined}
        />
      )}
    </>
  );
}
