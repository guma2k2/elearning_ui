"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import { FormTextarea } from "@/components/Form";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FieldGroup } from "@/components/ui/Field";
import {
  useAdminCourseQuestionsQuery,
  useCreateInstructorAnswerMutation,
  useDeleteInstructorAnswerMutation,
} from "@/features/admin/api/adminApi";
import {
  instructorReplySchema,
  type InstructorReplyFormValues,
} from "@/features/admin/schemas/adminSchemas";
import { useAuthStore } from "@/store/authStore";
import type { AnswerLecture } from "@/types/learning";
import { ADMIN_ROUTES, ROLES } from "@/utils/constants";
import { formatDate } from "@/utils/format";
import { joinPages } from "@/utils/pages";
import { isSameUser } from "@/utils/user";

function InstructorReplyForm({
  courseId,
  questionId,
}: {
  courseId: number;
  questionId: number;
}) {
  const replyMutation = useCreateInstructorAnswerMutation(courseId);
  const { control, handleSubmit, reset } = useForm<InstructorReplyFormValues>(
    {
      resolver: zodResolver(instructorReplySchema),
      defaultValues: { content: "" },
    }
  );

  return (
    <form
      onSubmit={handleSubmit((values) =>
        replyMutation.mutate(
          { questionLectureId: questionId, content: values.content },
          { onSuccess: () => reset({ content: "" }) }
        )
      )}
      noValidate
    >
      <FieldGroup className="gap-2">
        <FormTextarea
          control={control}
          name="content"
          rows={2}
          placeholder="Write an instructor reply..."
          aria-label="Instructor reply"
        />
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={replyMutation.isPending}>
            {replyMutation.isPending && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            )}
            Reply
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}

export function CourseQuestionsView({ courseId }: { courseId: number }) {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === ROLES.ADMIN;
  const questionsQuery = useAdminCourseQuestionsQuery(courseId);
  const deleteAnswerMutation = useDeleteInstructorAnswerMutation(courseId);
  const [answerToDelete, setAnswerToDelete] = useState<AnswerLecture | null>(
    null
  );

  const questions = joinPages(questionsQuery.data?.pages);

  return (
    <div className="max-w-4xl space-y-6">
      <div className="space-y-1">
        <Link
          href={ADMIN_ROUTES.COURSES}
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to courses
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">Course Q&amp;A</h1>
      </div>

      {questionsQuery.isPending ? (
        <ListCardsSkeleton count={3} />
      ) : questionsQuery.isLoadingError ? (
        <LoadErrorAlert
          title="Unable to load the questions."
          onRetry={questionsQuery.refetch}
        />
      ) : questions.length === 0 ? (
        <p className="rounded-xl border border-dashed bg-muted/30 p-10 text-center text-sm text-muted-foreground">
          No student questions for this course yet.
        </p>
      ) : (
        <div className="space-y-4">
          {questions.map((question) => (
            <Card key={question.id}>
              <CardContent className="space-y-4 p-5">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-primary">
                    Lecture: {question.lecture.title}
                  </p>
                  <h2 className="text-base font-semibold">{question.title}</h2>
                  <p className="text-xs text-muted-foreground">
                    Asked by {question.student.firstName}{" "}
                    {question.student.lastName} &bull;{" "}
                    {formatDate(question.createdAt)}
                  </p>
                  <p className="whitespace-pre-line pt-1 text-sm text-muted-foreground">
                    {question.description}
                  </p>
                </div>

                <div className="space-y-2 border-t pt-3">
                  {question.answers.map((answer) => (
                    <div
                      key={`${answer.user.role}-${answer.id}`}
                      className="flex items-start justify-between gap-3 rounded-lg bg-muted/40 p-3 text-sm"
                    >
                      <div className="space-y-0.5">
                        <p className="text-xs font-medium">
                          {answer.user.firstName} {answer.user.lastName} &bull;{" "}
                          <span className="font-normal text-muted-foreground">
                            {formatDate(answer.createdAt)}
                          </span>
                        </p>
                        <p className="whitespace-pre-line">{answer.content}</p>
                      </div>
                      {(isAdmin || isSameUser(user, answer.user)) && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive"
                          onClick={() => setAnswerToDelete(answer)}
                          aria-label="Delete reply"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <InstructorReplyForm
                    courseId={courseId}
                    questionId={question.id}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
          {questionsQuery.hasNextPage && (
            <Button
              type="button"
              variant="outline"
              onClick={() => questionsQuery.fetchNextPage()}
              disabled={questionsQuery.isFetchingNextPage}
            >
              {questionsQuery.isFetchingNextPage && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Load more questions
            </Button>
          )}
        </div>
      )}

      {answerToDelete && (
        <ConfirmDialog
          open
          onOpenChange={() => setAnswerToDelete(null)}
          title="Delete this reply?"
          description="The reply will be deleted."
          confirmLabel="Delete reply"
          destructive
          isPending={deleteAnswerMutation.isPending}
          onConfirm={() =>
            deleteAnswerMutation.mutate(answerToDelete, {
              onSuccess: () => setAnswerToDelete(null),
            })
          }
        />
      )}
    </div>
  );
}
