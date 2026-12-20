"use client";

import { useState, type ChangeEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2, Users } from "lucide-react";
import { FormInput, FormTextarea } from "@/components/Form";
import { CardGridSkeleton } from "@/components/skeletons/CardGridSkeleton";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldGroup } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  useCourseClassroomsQuery,
  useCreateClassroomMutation,
  useDeleteClassroomMutation,
} from "@/features/classroom/api/classroomApi";
import {
  classroomSchema,
  type ClassroomFormValues,
} from "@/features/classroom/schemas/classroomSchemas";
import { useAuthStore } from "@/store/authStore";
import { classroomDetailRoute, isAdminRole } from "@/utils/constants";

interface ClassroomListViewProps {
  courseId: number;
}

export function ClassroomListView({ courseId }: ClassroomListViewProps) {
  const user = useAuthStore((state) => state.user);
  const canManage = isAdminRole(user?.role);

  const classroomsQuery = useCourseClassroomsQuery(courseId);
  const createMutation = useCreateClassroomMutation(courseId);
  const deleteMutation = useDeleteClassroomMutation(courseId);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const { control, handleSubmit, reset } = useForm<ClassroomFormValues>({
    resolver: zodResolver(classroomSchema),
    defaultValues: { name: "", description: "" },
  });

  const onCreate = (values: ClassroomFormValues) => {
    createMutation.mutate(
      {
        payload: {
          name: values.name,
          description: values.description,
          courseId,
        },
        imageFile,
      },
      {
        onSuccess: () => {
          setDialogOpen(false);
          setImageFile(null);
          reset();
        },
      }
    );
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setImageFile(event.target.files?.[0] ?? null);
  };

  if (classroomsQuery.isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-9 w-56" />
        <CardGridSkeleton
          count={3}
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        />
      </div>
    );
  }

  const classrooms = classroomsQuery.data ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Classrooms</h1>
          <p className="text-sm text-muted-foreground">
            Join live sessions, download materials, and submit exercises.
          </p>
        </div>

        {canManage && (
          <Button type="button" onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4" />
            Create classroom
          </Button>
        )}
      </div>

      {classrooms.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-muted/30 p-12 text-center">
          <Users className="h-8 w-8 text-muted-foreground" />
          <p className="font-medium">No classrooms for this course yet</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {classrooms.map((classroom) => (
            <Card key={classroom.id} className="flex flex-col overflow-hidden">
              <Link
                href={classroomDetailRoute(classroom.id, courseId)}
                className="relative aspect-video w-full bg-muted"
              >
                <Image
                  src={classroom.image || "/images/banner-udemy.jpg"}
                  alt={classroom.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                />
              </Link>
              <CardContent className="flex flex-1 flex-col gap-2 p-4">
                <Link
                  href={classroomDetailRoute(classroom.id, courseId)}
                  className="text-base font-semibold hover:text-primary"
                >
                  {classroom.name}
                </Link>
                {classroom.description && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {classroom.description}
                  </p>
                )}
                <div className="mt-auto flex items-center justify-between pt-3">
                  <span className="text-xs text-muted-foreground">
                    {classroom.user.firstName} {classroom.user.lastName}
                  </span>
                  {canManage && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => deleteMutation.mutate(classroom.id)}
                      aria-label={`Delete ${classroom.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader>
          <DialogTitle>Create classroom</DialogTitle>
          <DialogDescription>
            Add a new classroom for enrolled students.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onCreate)} noValidate>
          <FieldGroup className="gap-4">
            <FormInput
              control={control}
              name="name"
              label="Classroom name"
              placeholder="e.g. Cohort A - Evening"
            />
            <FormTextarea
              control={control}
              name="description"
              label="Description"
              rows={3}
              placeholder="Brief description of the classroom"
            />
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Cover image</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border file:border-input file:bg-background file:px-3 file:py-1.5 file:text-xs file:font-medium"
              />
            </div>
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Create
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
