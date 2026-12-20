"use client";

import { useState, type ChangeEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  useDeleteStudentSubmissionMutation,
  useExerciseDetailQuery,
  useExerciseSubmissionsListQuery,
  useSaveStudentSubmissionMutation,
  useStudentSubmissionQuery,
} from "@/features/classroom/api/classroomApi";
import { useAuthStore } from "@/store/authStore";
import { classroomDetailRoute, isAdminRole } from "@/utils/constants";
import { formatDate } from "@/utils/format";
import { downloadAttachmentFile } from "@/utils/media";

interface ExerciseDetailViewProps {
  exerciseId: number;
  courseId: number;
}

export function ExerciseDetailView({
  exerciseId,
  courseId,
}: ExerciseDetailViewProps) {
  const user = useAuthStore((state) => state.user);
  const canManage = isAdminRole(user?.role);

  const exerciseQuery = useExerciseDetailQuery(exerciseId);
  const submissionQuery = useStudentSubmissionQuery(exerciseId, !canManage);
  const submissionsListQuery = useExerciseSubmissionsListQuery(
    exerciseId,
    canManage
  );
  const saveSubmissionMutation = useSaveStudentSubmissionMutation(exerciseId);
  const deleteSubmissionMutation =
    useDeleteStudentSubmissionMutation(exerciseId);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  if (exerciseQuery.isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-4 w-44" />
        <Card>
          <CardContent className="space-y-4 p-6">
            <div className="flex items-center justify-between">
              <Skeleton className="h-7 w-64" />
              <Skeleton className="h-6 w-32 rounded-md" />
            </div>
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-4 p-6">
            <Skeleton className="h-6 w-36" />
            <div className="flex gap-3">
              <Skeleton className="h-10 w-32 rounded-md" />
              <Skeleton className="h-10 w-32 rounded-md" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (exerciseQuery.isError || !exerciseQuery.data) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">Exercise not found</h1>
      </div>
    );
  }

  const exercise = exerciseQuery.data;
  const submission = submissionQuery.data;
  const submissionsList = submissionsListQuery.data ?? [];

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSelectedFile(event.target.files?.[0] ?? null);
  };

  const handleSave = (submitted: boolean) => {
    if (!selectedFile && !submission) {
      toast.error("Please select a file before submitting.");
      return;
    }
    saveSubmissionMutation.mutate(
      {
        existingId: submission?.id,
        file: selectedFile,
        existingFileName: submission?.fileName,
        existingFileUrl: submission?.fileUrl,
        submitted,
      },
      {
        onSuccess: () => setSelectedFile(null),
      }
    );
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href={classroomDetailRoute(exercise.classroom.id, courseId)}
        className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {exercise.classroom.name}
      </Link>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-2xl">{exercise.title}</CardTitle>
            <Badge variant="secondary">Due: {exercise.deadline}</Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Posted {formatDate(exercise.createdAt)}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
            {exercise.description}
          </p>

          {exercise.files.length > 0 && (
            <div className="space-y-2 border-t pt-4">
              <p className="text-sm font-semibold">Attachments</p>
              <div className="flex flex-wrap gap-2">
                {exercise.files.map((file) => (
                  <Button
                    key={file.id}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      void downloadAttachmentFile(file).catch(() =>
                        toast.error("Unable to download file.")
                      );
                    }}
                  >
                    <Download className="h-3.5 w-3.5" />
                    {file.fileName}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {canManage ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Student Submissions ({submissionsList.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {submissionsListQuery.isLoading ? (
              <TableSkeleton columns={4} rows={4} />
            ) : submissionsList.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No submissions yet.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-left text-sm">
                  <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="px-4 py-2.5">Student</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5">Submitted at</th>
                      <th className="px-4 py-2.5 text-right">File</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {submissionsList.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-2.5 font-medium">
                          {item.student.firstName} {item.student.lastName}
                        </td>
                        <td className="px-4 py-2.5">
                          <Badge
                            variant={item.submitted ? "default" : "secondary"}
                          >
                            {item.submitted ? "Submitted" : "Draft"}
                          </Badge>
                        </td>
                        <td className="px-4 py-2.5 text-muted-foreground">
                          {item.submittedTime}
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              void downloadAttachmentFile({
                                id: item.id,
                                fileName: item.fileName,
                                fileUrl: item.fileUrl,
                              }).catch(() =>
                                toast.error("Unable to download file.")
                              );
                            }}
                          >
                            <Download className="h-3.5 w-3.5" />
                            {item.fileName}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-lg">Your Work</CardTitle>
              {submission && (
                <Badge
                  variant={submission.submitted ? "default" : "secondary"}
                >
                  {submission.submitted ? "Submitted" : "Draft"}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {submissionQuery.isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full rounded-lg" />
                <div className="flex gap-3">
                  <Skeleton className="h-10 w-32 rounded-md" />
                  <Skeleton className="h-10 w-32 rounded-md" />
                </div>
              </div>
            ) : (
              <>
            {submission && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/30 p-3 text-sm">
                <span className="truncate font-medium">
                  {submission.fileName}
                </span>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      void downloadAttachmentFile({
                        id: submission.id,
                        fileName: submission.fileName,
                        fileUrl: submission.fileUrl,
                      }).catch(() => toast.error("Unable to download file."));
                    }}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                    onClick={() =>
                      deleteSubmissionMutation.mutate(submission.id)
                    }
                    disabled={deleteSubmissionMutation.isPending}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm font-medium hover:bg-accent">
                <Upload className="h-4 w-4" />
                {selectedFile ? selectedFile.name : "Select file"}
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>

              <Button
                type="button"
                onClick={() => handleSave(true)}
                disabled={saveSubmissionMutation.isPending}
              >
                {saveSubmissionMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Submit work
              </Button>

              {submission?.submitted && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleSave(false)}
                  disabled={saveSubmissionMutation.isPending}
                >
                  Unsubmit
                </Button>
              )}
            </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
