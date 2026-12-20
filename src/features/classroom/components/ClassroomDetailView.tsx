"use client";

import { useState, type ChangeEvent } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Calendar,
  ClipboardList,
  Download,
  FileText,
  Loader2,
  MessageSquare,
  PenTool,
  Star,
  Trash2,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { FormBase, FormInput, FormTextarea } from "@/components/Form";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import {
  Dialog,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldGroup } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";
import { StarRating } from "@/components/ui/StarRating";
import {
  useClassroomDetailQuery,
  useClassroomReviewsQuery,
  useCreateExerciseMutation,
  useCreateMeetingMutation,
  useCreateReferenceMutation,
  useDeleteExerciseMutation,
  useDeleteMeetingMutation,
  useDeleteReferenceMutation,
  useSaveClassroomReviewMutation,
} from "@/features/classroom/api/classroomApi";
import {
  classroomReviewSchema,
  exerciseSchema,
  meetingSchema,
  referenceSchema,
  type ClassroomReviewFormValues,
  type ExerciseFormValues,
  type MeetingFormValues,
  type ReferenceFormValues,
} from "@/features/classroom/schemas/classroomSchemas";
import { useAuthStore } from "@/store/authStore";
import {
  ROUTES,
  chatRoomRoute,
  classroomCourseRoute,
  exerciseDetailRoute,
  isAdminRole,
  meetingRoute,
} from "@/utils/constants";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format";
import { downloadAttachmentFile } from "@/utils/media";

interface ClassroomDetailViewProps {
  classroomId: number;
  courseId: number;
}

const STAR_VALUES = [1, 2, 3, 4, 5] as const;

export function ClassroomDetailView({
  classroomId,
  courseId,
}: ClassroomDetailViewProps) {
  const user = useAuthStore((state) => state.user);
  const canManage = isAdminRole(user?.role);

  const detailQuery = useClassroomDetailQuery(classroomId);
  const reviewsQuery = useClassroomReviewsQuery(classroomId);
  const createMeetingMutation = useCreateMeetingMutation(classroomId);
  const deleteMeetingMutation = useDeleteMeetingMutation(classroomId);
  const createRefMutation = useCreateReferenceMutation(classroomId);
  const deleteRefMutation = useDeleteReferenceMutation(classroomId);
  const createExerciseMutation = useCreateExerciseMutation(classroomId);
  const deleteExerciseMutation = useDeleteExerciseMutation(classroomId);
  const saveReviewMutation = useSaveClassroomReviewMutation(classroomId);

  const [activeTab, setActiveTab] = useState<"stream" | "reviews">("stream");
  const [modalType, setModalType] = useState<
    "meeting" | "reference" | "exercise" | null
  >(null);
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);

  const meetingForm = useForm<MeetingFormValues>({
    resolver: zodResolver(meetingSchema),
    defaultValues: { code: "", startTime: "", endTime: "" },
  });

  const referenceForm = useForm<ReferenceFormValues>({
    resolver: zodResolver(referenceSchema),
    defaultValues: { description: "" },
  });

  const exerciseForm = useForm<ExerciseFormValues>({
    resolver: zodResolver(exerciseSchema),
    defaultValues: { title: "", description: "", deadline: "" },
  });

  const reviewForm = useForm<ClassroomReviewFormValues>({
    resolver: zodResolver(classroomReviewSchema),
    defaultValues: { ratingStar: 5, content: "" },
  });

  if (detailQuery.isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-3 rounded-2xl border bg-card p-6">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <ListCardsSkeleton count={3} />
      </div>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">Classroom not found</h1>
        <Button asChild>
          <Link href={classroomCourseRoute(courseId)}>Back to classrooms</Link>
        </Button>
      </div>
    );
  }

  const classroom = detailQuery.data;
  const reviews = reviewsQuery.data ?? [];

  const closeModal = () => {
    setModalType(null);
    setAttachmentFile(null);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setAttachmentFile(event.target.files?.[0] ?? null);
  };

  const onCreateMeeting = (values: MeetingFormValues) => {
    createMeetingMutation.mutate(
      { ...values, classroomId },
      {
        onSuccess: () => {
          meetingForm.reset();
          closeModal();
        },
      }
    );
  };

  const onCreateReference = (values: ReferenceFormValues) => {
    createRefMutation.mutate(
      { payload: { ...values, classroomId }, file: attachmentFile },
      {
        onSuccess: () => {
          referenceForm.reset();
          closeModal();
        },
      }
    );
  };

  const onCreateExercise = (values: ExerciseFormValues) => {
    createExerciseMutation.mutate(
      { payload: { ...values, classroomId }, file: attachmentFile },
      {
        onSuccess: () => {
          exerciseForm.reset();
          closeModal();
        },
      }
    );
  };

  const onSaveReview = (values: ClassroomReviewFormValues) => {
    saveReviewMutation.mutate(
      { ...values, classroomId },
      { onSuccess: () => reviewForm.reset({ ratingStar: 5, content: "" }) }
    );
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border bg-card p-6">
        <div className="space-y-2">
          <Link
            href={classroomCourseRoute(courseId)}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All classrooms
          </Link>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {classroom.name}
          </h1>
          {classroom.description && (
            <p className="max-w-2xl text-sm text-muted-foreground">
              {classroom.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={chatRoomRoute(`classroom-${classroomId}`)}>
              <MessageSquare className="h-4 w-4" />
              Room chat
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href={ROUTES.WHITEBOARD}>
              <PenTool className="h-4 w-4" />
              Whiteboard
            </Link>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant={activeTab === "stream" ? "default" : "ghost"}
            onClick={() => setActiveTab("stream")}
          >
            Stream
          </Button>
          <Button
            type="button"
            size="sm"
            variant={activeTab === "reviews" ? "default" : "ghost"}
            onClick={() => setActiveTab("reviews")}
          >
            Reviews ({reviews.length})
          </Button>
        </div>

        {canManage && activeTab === "stream" && (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setModalType("meeting")}
            >
              <Video className="h-3.5 w-3.5" />
              New meeting
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setModalType("reference")}
            >
              <FileText className="h-3.5 w-3.5" />
              New material
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => setModalType("exercise")}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              New exercise
            </Button>
          </div>
        )}
      </div>

      {activeTab === "stream" ? (
        <div className="space-y-4">
          {classroom.events.length === 0 ? (
            <p className="rounded-xl border border-dashed bg-muted/30 p-10 text-center text-sm text-muted-foreground">
              No classroom activities posted yet.
            </p>
          ) : (
            classroom.events.map((event) => (
              <Card key={`${event.type}-${event.id}`}>
                <CardContent className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <Badge variant="secondary" className="uppercase">
                        {event.type}
                      </Badge>
                      <p className="text-xs text-muted-foreground">
                        Posted {formatDate(event.createdAt)}
                      </p>
                    </div>
                    {canManage && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => {
                          if (event.type === "meeting") {
                            deleteMeetingMutation.mutate(event.id);
                          } else if (event.type === "reference") {
                            deleteRefMutation.mutate(event.id);
                          } else {
                            deleteExerciseMutation.mutate(event.id);
                          }
                        }}
                        aria-label="Delete item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  {event.type === "meeting" && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1 text-sm">
                        <p className="font-semibold">
                          Live session: {event.code}
                        </p>
                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5" />
                          {event.startTime} &rarr; {event.endTime}
                        </p>
                      </div>
                      <Button size="sm" asChild>
                        <Link href={meetingRoute(event.code)}>
                          <Video className="h-4 w-4" />
                          Join meeting
                        </Link>
                      </Button>
                    </div>
                  )}

                  {event.type === "reference" && (
                    <div className="space-y-3">
                      <p className="whitespace-pre-line text-sm">
                        {event.description}
                      </p>
                      {event.files.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {event.files.map((file) => (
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
                      )}
                    </div>
                  )}

                  {event.type === "exercise" && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1">
                        <p className="font-semibold">{event.title}</p>
                        <p className="line-clamp-2 text-sm text-muted-foreground">
                          {event.description}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Deadline: {event.deadline}
                        </p>
                      </div>
                      <Button size="sm" asChild>
                        <Link href={exerciseDetailRoute(event.id, courseId)}>
                          View exercise
                        </Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <Card>
            <CardContent className="p-5">
              <form onSubmit={reviewForm.handleSubmit(onSaveReview)} noValidate>
                <FieldGroup className="gap-4">
                  <FormBase
                    control={reviewForm.control}
                    name="ratingStar"
                    label="Rate this classroom"
                  >
                    {(field) => {
                      const val = Number(field.value) || 0;
                      return (
                        <div className="flex gap-1">
                          {STAR_VALUES.map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => field.onChange(star)}
                              aria-label={`Rate ${star} stars`}
                            >
                              <Star
                                className={cn(
                                  "h-6 w-6",
                                  star <= val
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-muted-foreground/40"
                                )}
                              />
                            </button>
                          ))}
                        </div>
                      );
                    }}
                  </FormBase>

                  <FormTextarea
                    control={reviewForm.control}
                    name="content"
                    label="Your feedback"
                    rows={3}
                    placeholder="Share your experience with this classroom..."
                  />

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={saveReviewMutation.isPending}
                    >
                      {saveReviewMutation.isPending && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      Submit review
                    </Button>
                  </div>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {reviewsQuery.isLoading ? (
              <ListCardsSkeleton count={3} showRating />
            ) : reviews.map((review) => (
              <Card key={review.id}>
                <CardContent className="space-y-2 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">
                      {review.student.firstName} {review.student.lastName}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>
                  <StarRating
                    rating={review.ratingStar}
                    showValue={false}
                    size="sm"
                  />
                  <p className="text-sm text-muted-foreground">
                    {review.content}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <Dialog open={modalType === "meeting"} onOpenChange={closeModal}>
        <DialogHeader>
          <DialogTitle>Schedule meeting</DialogTitle>
        </DialogHeader>
        <form onSubmit={meetingForm.handleSubmit(onCreateMeeting)} noValidate>
          <FieldGroup className="gap-4">
            <FormInput
              control={meetingForm.control}
              name="code"
              label="Meeting code"
              placeholder="e.g. room-abc-123"
            />
            <FormInput
              control={meetingForm.control}
              name="startTime"
              label="Start time"
              type="datetime-local"
            />
            <FormInput
              control={meetingForm.control}
              name="endTime"
              label="End time"
              type="datetime-local"
            />
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" disabled={createMeetingMutation.isPending}>
              Create meeting
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      <Dialog open={modalType === "reference"} onOpenChange={closeModal}>
        <DialogHeader>
          <DialogTitle>Post learning material</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={referenceForm.handleSubmit(onCreateReference)}
          noValidate
        >
          <FieldGroup className="gap-4">
            <FormTextarea
              control={referenceForm.control}
              name="description"
              label="Description"
              rows={3}
            />
            <div className="space-y-1.5">
              <label className="text-sm font-medium">
                Attachment (optional)
              </label>
              <input
                type="file"
                onChange={handleFileChange}
                className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border file:border-input file:bg-background file:px-3 file:py-1.5 file:text-xs file:font-medium"
              />
            </div>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" disabled={createRefMutation.isPending}>
              Post material
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      <Dialog open={modalType === "exercise"} onOpenChange={closeModal}>
        <DialogHeader>
          <DialogTitle>Create exercise</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={exerciseForm.handleSubmit(onCreateExercise)}
          noValidate
        >
          <FieldGroup className="gap-4">
            <FormInput
              control={exerciseForm.control}
              name="title"
              label="Title"
            />
            <FormTextarea
              control={exerciseForm.control}
              name="description"
              label="Instructions"
              rows={3}
            />
            <FormInput
              control={exerciseForm.control}
              name="deadline"
              label="Deadline"
              type="datetime-local"
            />
            <div className="space-y-1.5">
              <label className="text-sm font-medium">
                Attachment (optional)
              </label>
              <input
                type="file"
                onChange={handleFileChange}
                className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border file:border-input file:bg-background file:px-3 file:py-1.5 file:text-xs file:font-medium"
              />
            </div>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" disabled={createExerciseMutation.isPending}>
              Create exercise
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
