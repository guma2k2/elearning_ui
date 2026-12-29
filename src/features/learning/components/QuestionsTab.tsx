"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { FormInput, FormTextarea } from "@/components/Form";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FieldGroup } from "@/components/ui/Field";
import {
  useCreateQuestionMutation,
  useDeleteQuestionMutation,
  useLectureQuestionsQuery,
} from "@/features/learning/api/learningApi";
import { QuestionCard } from "@/features/learning/components/QuestionCard";
import {
  questionLectureSchema,
  type QuestionLectureFormValues,
} from "@/features/learning/schemas/learningSchemas";
import { useIsStudent } from "@/store/authStore";
import type { QuestionLecture } from "@/types/learning";
import { joinPages } from "@/utils/pages";

interface QuestionsTabProps {
  courseId: number;
  sectionId?: number;
  lectureId?: number;
}

export function QuestionsTab({
  courseId,
  sectionId,
  lectureId,
}: QuestionsTabProps) {
  const isStudent = useIsStudent();
  const [selectedScope, setScope] = useState<"lecture" | "section" | "course">(
    "lecture"
  );
  const scope =
    selectedScope === "lecture" && !lectureId ? "course" : selectedScope;
  const [expandedQuestionId, setExpandedQuestionId] = useState<number | null>(
    null
  );

  const [questionToDelete, setQuestionToDelete] =
    useState<QuestionLecture | null>(null);

  const targetId =
    scope === "lecture"
      ? lectureId
      : scope === "section"
        ? sectionId
        : courseId;

  const questionsQuery = useLectureQuestionsQuery(scope, targetId);
  const createQuestionMutation = useCreateQuestionMutation();
  const deleteQuestionMutation = useDeleteQuestionMutation();

  const { control, handleSubmit, reset } = useForm<QuestionLectureFormValues>({
    resolver: zodResolver(questionLectureSchema),
    defaultValues: { title: "", description: "" },
  });

  const onAsk = (values: QuestionLectureFormValues) => {
    if (!lectureId) return;
    createQuestionMutation.mutate(
      {
        lectureId,
        title: values.title,
        description: values.description || undefined,
      },
      { onSuccess: () => reset({ title: "", description: "" }) }
    );
  };

  const questions = joinPages(questionsQuery.data?.pages);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold">Questions and answers</h3>
        <div className="flex gap-1.5">
          {lectureId && (
            <Button
              type="button"
              size="sm"
              variant={scope === "lecture" ? "default" : "outline"}
              aria-pressed={scope === "lecture"}
              onClick={() => setScope("lecture")}
            >
              This lecture
            </Button>
          )}
          {sectionId && (
            <Button
              type="button"
              size="sm"
              variant={scope === "section" ? "default" : "outline"}
              aria-pressed={scope === "section"}
              onClick={() => setScope("section")}
            >
              This section
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant={scope === "course" ? "default" : "outline"}
            aria-pressed={scope === "course"}
            onClick={() => setScope("course")}
          >
            All lectures
          </Button>
        </div>
      </div>

      {lectureId && isStudent && (
        <form
          onSubmit={handleSubmit(onAsk)}
          className="rounded-lg border bg-card p-4"
          noValidate
        >
          <FieldGroup className="gap-3">
            <FormInput
              control={control}
              name="title"
              label="Ask a question"
              placeholder="Summarize your question"
            />
            <FormTextarea
              control={control}
              name="description"
              rows={3}
              placeholder="Provide more details (optional)..."
              aria-label="Question details"
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                size="sm"
                disabled={createQuestionMutation.isPending}
              >
                {createQuestionMutation.isPending && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                Post question
              </Button>
            </div>
          </FieldGroup>
        </form>
      )}

      {questionsQuery.isPending ? (
        <ListCardsSkeleton count={3} />
      ) : questionsQuery.isLoadingError ? (
        <LoadErrorAlert
          title="Unable to load the questions."
          onRetry={questionsQuery.refetch}
        />
      ) : questions.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No questions yet. Start the discussion!
        </p>
      ) : (
        <div className="space-y-4">
          {questions.map((question) => (
            <QuestionCard
              key={question.id}
              question={question}
              isExpanded={expandedQuestionId === question.id}
              onToggle={() =>
                setExpandedQuestionId((prev) =>
                  prev === question.id ? null : question.id
                )
              }
              onDelete={() => setQuestionToDelete(question)}
            />
          ))}
          {questionsQuery.hasNextPage && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => questionsQuery.fetchNextPage()}
              disabled={questionsQuery.isFetchingNextPage}
            >
              {questionsQuery.isFetchingNextPage && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              Load more questions
            </Button>
          )}
        </div>
      )}

      {questionToDelete && (
        <ConfirmDialog
          open
          onOpenChange={() => setQuestionToDelete(null)}
          title={`Delete question "${questionToDelete.title}"?`}
          description="The question will be deleted."
          confirmLabel="Delete question"
          destructive
          isPending={deleteQuestionMutation.isPending}
          onConfirm={() =>
            deleteQuestionMutation.mutate(questionToDelete.id, {
              onSuccess: () => setQuestionToDelete(null),
            })
          }
        />
      )}
    </div>
  );
}
