"use client";

import { useState } from "react";
import { HelpCircle, Plus, Video } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { LectureDialog } from "@/features/teach/components/editor/LectureDialog";
import { QuestionDialog } from "@/features/teach/components/editor/QuestionDialog";
import { QuizDialog } from "@/features/teach/components/editor/QuizDialog";
import { SectionDialog } from "@/features/teach/components/editor/SectionDialog";
import type {
  AdminCourse,
  LectureItem,
  QuizItem,
  Section,
} from "@/types/course";

type OpenDialog =
  | { type: "section"; section?: Section }
  | { type: "lecture"; sectionId: number; lecture?: LectureItem }
  | { type: "quiz"; sectionId: number; quiz?: QuizItem }
  | { type: "question"; quizId: number };

export function CurriculumTab({
  course,
  readOnly,
}: {
  course: AdminCourse;
  readOnly: boolean;
}) {
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const closeDialog = () => setDialog(null);

  return (
    <div className="max-w-4xl space-y-5">
      <fieldset disabled={readOnly} className="space-y-5">
        <div className="flex justify-end">
          <Button type="button" onClick={() => setDialog({ type: "section" })}>
            <Plus className="h-4 w-4" />
            Add section
          </Button>
        </div>

        {course.sections.length === 0 ? (
          <p className="rounded-xl border border-dashed bg-muted/30 p-10 text-center text-sm text-muted-foreground">
            No sections created yet.
          </p>
        ) : (
          course.sections.map((section) => (
            <SectionCard
              key={section.id}
              section={section}
              onOpenDialog={setDialog}
            />
          ))
        )}
      </fieldset>

      {dialog?.type === "section" && (
        <SectionDialog
          course={course}
          section={dialog.section}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === "lecture" && (
        <LectureDialog
          courseId={course.id}
          sectionId={dialog.sectionId}
          lecture={dialog.lecture}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === "quiz" && (
        <QuizDialog
          courseId={course.id}
          sectionId={dialog.sectionId}
          quiz={dialog.quiz}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === "question" && (
        <QuestionDialog
          courseId={course.id}
          quizId={dialog.quizId}
          onClose={closeDialog}
        />
      )}
    </div>
  );
}

function SectionCard({
  section,
  onOpenDialog,
}: {
  section: Section;
  onOpenDialog: (dialog: OpenDialog) => void;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
        <div>
          <CardTitle className="text-base">
            Section {section.number}: {section.title}
          </CardTitle>
          {section.objective && (
            <p className="text-xs text-muted-foreground">{section.objective}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onOpenDialog({ type: "section", section })}
          >
            Edit
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              onOpenDialog({ type: "lecture", sectionId: section.id })
            }
          >
            <Video className="h-3.5 w-3.5" />
            Add lecture
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              onOpenDialog({ type: "quiz", sectionId: section.id })
            }
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Add quiz
          </Button>
        </div>
      </CardHeader>
      <CardContent className="divide-y border-t pt-2">
        {section.curriculums.length === 0 ? (
          <p className="py-3 text-xs text-muted-foreground">
            No lectures or quizzes in this section yet.
          </p>
        ) : (
          section.curriculums.map((item) => (
            <div
              key={`${item.type}-${item.id}`}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
            >
              <div className="flex items-center gap-2">
                {item.type === "lecture" ? (
                  <Video className="h-4 w-4 text-primary" />
                ) : (
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                )}
                <span>{item.title}</span>
              </div>
              <div className="flex gap-2">
                {item.type === "quiz" && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      onOpenDialog({ type: "question", quizId: item.id })
                    }
                  >
                    + Question
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    onOpenDialog(
                      item.type === "lecture"
                        ? {
                            type: "lecture",
                            sectionId: section.id,
                            lecture: item,
                          }
                        : { type: "quiz", sectionId: section.id, quiz: item }
                    )
                  }
                >
                  Edit
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
