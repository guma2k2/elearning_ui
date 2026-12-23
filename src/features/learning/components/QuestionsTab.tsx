"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, MessageSquare, Trash2 } from "lucide-react";
import { FormInput, FormTextarea } from "@/components/Form";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Button } from "@/components/ui/Button";
import { FieldGroup } from "@/components/ui/Field";
import {
  useCreateAnswerMutation,
  useCreateQuestionMutation,
  useDeleteAnswerMutation,
  useDeleteQuestionMutation,
  useLectureQuestionsQuery,
} from "@/features/learning/api/learningApi";
import {
  answerLectureSchema,
  questionLectureSchema,
  type AnswerLectureFormValues,
  type QuestionLectureFormValues,
} from "@/features/learning/schemas/learningSchemas";
import { useAuthStore, useIsStudent } from "@/store/authStore";
import { ROLES } from "@/utils/constants";
import { formatDate } from "@/utils/format";
import { isSameUser } from "@/utils/user";

interface ReplyFormProps {
  questionId: number;
  role: string;
}

function ReplyForm({ questionId, role }: ReplyFormProps) {
  const createAnswerMutation = useCreateAnswerMutation();
  const { control, handleSubmit, reset } = useForm<AnswerLectureFormValues>({
    resolver: zodResolver(answerLectureSchema),
    defaultValues: { content: "" },
  });

  const onSubmit = (values: AnswerLectureFormValues) => {
    createAnswerMutation.mutate(
      { role, questionLectureId: questionId, content: values.content },
      { onSuccess: () => reset({ content: "" }) }
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup className="gap-2">
        <FormTextarea
          control={control}
          name="content"
          rows={2}
          placeholder="Write a reply..."
          aria-label="Reply content"
        />
        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            disabled={createAnswerMutation.isPending}
          >
            {createAnswerMutation.isPending && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            )}
            Reply
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}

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
  const user = useAuthStore((state) => state.user);
  const isStudent = useIsStudent();
  const isAdmin = user?.role === ROLES.ADMIN;
  const [scope, setScope] = useState<"lecture" | "section" | "course">(
    lectureId ? "lecture" : "course"
  );
  const [expandedQuestionId, setExpandedQuestionId] = useState<number | null>(
    null
  );

  const targetId =
    scope === "lecture"
      ? lectureId
      : scope === "section"
        ? sectionId
        : courseId;

  const questionsQuery = useLectureQuestionsQuery(scope, targetId);
  const createQuestionMutation = useCreateQuestionMutation();
  const deleteQuestionMutation = useDeleteQuestionMutation();
  const deleteAnswerMutation = useDeleteAnswerMutation();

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
        description: values.description,
      },
      { onSuccess: () => reset({ title: "", description: "" }) }
    );
  };

  const questions = questionsQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold">Questions & Answers</h3>
        <div className="flex gap-1.5">
          {lectureId && (
            <Button
              type="button"
              size="sm"
              variant={scope === "lecture" ? "default" : "outline"}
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
              onClick={() => setScope("section")}
            >
              This section
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant={scope === "course" ? "default" : "outline"}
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
              placeholder="Provide more details..."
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

      {questionsQuery.isLoading ? (
        <ListCardsSkeleton count={3} />
      ) : questions.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No questions yet. Start the discussion!
        </p>
      ) : (
        <div className="space-y-4">
          {questions.map((question) => {
            const isExpanded = expandedQuestionId === question.id;
            const canDeleteQuestion =
              isAdmin || isSameUser(user, question.student);

            return (
              <div
                key={question.id}
                className="space-y-3 rounded-lg border bg-card p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h4 className="font-semibold">{question.title}</h4>
                    <p className="text-xs text-muted-foreground">
                      {question.student.firstName} {question.student.lastName}{" "}
                      &bull; {formatDate(question.createdAt)}
                    </p>
                  </div>
                  {canDeleteQuestion && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => deleteQuestionMutation.mutate(question.id)}
                      disabled={deleteQuestionMutation.isPending}
                      aria-label="Delete question"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>

                <p className="whitespace-pre-line text-sm text-muted-foreground">
                  {question.description}
                </p>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 text-xs"
                  onClick={() =>
                    setExpandedQuestionId(isExpanded ? null : question.id)
                  }
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  {question.answers.length} repl
                  {question.answers.length === 1 ? "y" : "ies"}
                </Button>

                {isExpanded && (
                  <div className="space-y-3 border-t pt-3">
                    {question.answers.map((answer) => (
                      <div
                        key={`${answer.user.role}-${answer.id}`}
                        className="flex items-start justify-between gap-3 rounded-md bg-muted/40 p-3 text-sm"
                      >
                        <div className="space-y-1">
                          <p className="text-xs font-medium">
                            {answer.user.firstName} {answer.user.lastName}{" "}
                            <span className="font-normal text-muted-foreground">
                              &bull; {formatDate(answer.createdAt)}
                            </span>
                          </p>
                          <p className="whitespace-pre-line">{answer.content}</p>
                        </div>
                        {(isAdmin || isSameUser(user, answer.user)) && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={() => deleteAnswerMutation.mutate(answer)}
                            aria-label="Delete reply"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    ))}

                    {user && (
                      <ReplyForm questionId={question.id} role={user.role} />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
