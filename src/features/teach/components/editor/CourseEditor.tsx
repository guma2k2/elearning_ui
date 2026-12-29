"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SearchX } from "lucide-react";
import { EmptyPanel } from "@/components/EmptyPanel";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { FormCardSkeleton } from "@/components/skeletons/FormCardSkeleton";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useEditedCourseQuery } from "@/features/teach/api/editorApi";
import { useIsContentBusy } from "@/features/teach/api/curriculumApi";
import { ContentPart } from "@/features/teach/components/editor/ContentPart";
import { CoursePageForm } from "@/features/teach/components/editor/CoursePageForm";
import { EditorHead } from "@/features/teach/components/editor/EditorHead";
import { EditorNav } from "@/features/teach/components/editor/EditorNav";
import { GoalsForm } from "@/features/teach/components/editor/GoalsForm";
import { LeaveGuard } from "@/features/teach/components/editor/LeaveGuard";
import { StudentQuestions } from "@/features/teach/components/editor/StudentQuestions";
import {
  EDITOR_PARTS,
  editorPartHref,
  findEditorPart,
  type EditorPart,
} from "@/features/teach/editorParts";
import { useMessages } from "@/i18n/LanguageProvider";
import { useUnsavedStore } from "@/store/unsavedStore";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import type { AdminCourse } from "@/types/course";
import { ADMIN_ROUTES, COURSE_STATUS } from "@/utils/constants";

/** The API answers "unauthorized" for the course of someone else. */
const NOT_FOUND_CODES: readonly (string | undefined)[] = [
  API_ERROR_CODES.COURSE_NOT_FOUND,
  API_ERROR_CODES.UNAUTHORIZED,
];

function EditorSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-8 w-72 max-w-full" />
      </div>
      <Skeleton className="h-11 w-full" />
      <FormCardSkeleton fields={6} className="max-w-3xl" />
    </div>
  );
}

function LoadedEditor({ course }: { course: AdminCourse }) {
  const { editor } = useMessages();
  const openPart = findEditorPart(useSearchParams());
  const requestLeave = useUnsavedStore((state) => state.requestLeave);
  // A new key empties the forms, because leaving a part gives up what was typed.
  const [formsKey, setFormsKey] = useState(0);
  const isLocked = course.status === COURSE_STATUS.UNDER_REVIEW;

  const isContentBusy = useIsContentBusy(course.id);

  const showPart = (part: EditorPart) => {
    if (part === openPart) return;
    requestLeave(() => {
      setFormsKey((key) => key + 1);
      window.history.pushState(null, "", editorPartHref(part));
    });
  };

  const parts: Record<EditorPart, ReactNode> = {
    content: <ContentPart course={course} isLocked={isLocked} />,
    page: <CoursePageForm course={course} isLocked={isLocked} />,
    goals: <GoalsForm course={course} isLocked={isLocked} />,
    questions: (
      <StudentQuestions course={course} isOpen={openPart === "questions"} />
    ),
  };

  return (
    <div className="group/editor flex flex-col gap-3 pb-8 text-sm">
      <div inert={isContentBusy} className="contents">
        <EditorHead course={course} onOpenPart={showPart} />
        <EditorNav openPart={openPart} onOpen={showPart} />
      </div>
      {/* All parts stay in the page, so the browser's back button keeps what was typed. */}
      <div key={formsKey} className="pt-3">
        {EDITOR_PARTS.map((part) => (
          <section
            key={part}
            aria-label={editor.parts[part]}
            hidden={part !== openPart}
          >
            {parts[part]}
          </section>
        ))}
      </div>
      <LeaveGuard />
    </div>
  );
}

export function CourseEditor({ courseId }: { courseId: number }) {
  const { editor } = useMessages();
  const courseQuery = useEditedCourseQuery(courseId);

  if (courseQuery.isPending) return <EditorSkeleton />;
  if (courseQuery.isLoadingError) {
    return NOT_FOUND_CODES.includes(getApiErrorCode(courseQuery.error)) ? (
      <EmptyPanel
        icon={SearchX}
        title={editor.notFoundTitle}
        text={editor.notFoundText}
      >
        <Button asChild>
          <Link href={ADMIN_ROUTES.COURSES}>{editor.backToCourses}</Link>
        </Button>
      </EmptyPanel>
    ) : (
      <LoadErrorAlert
        title={editor.loadFailed}
        onRetry={courseQuery.refetch}
      />
    );
  }
  return <LoadedEditor course={courseQuery.data} />;
}
