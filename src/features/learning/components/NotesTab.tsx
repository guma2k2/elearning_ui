"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Clock, Loader2, Pencil, Trash2 } from "lucide-react";
import { FormTextarea } from "@/components/Form";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FieldGroup } from "@/components/ui/Field";
import {
  useCreateNoteMutation,
  useDeleteNoteMutation,
  useNotesQuery,
  useUpdateNoteMutation,
} from "@/features/learning/api/learningApi";
import {
  noteSchema,
  type NoteFormValues,
} from "@/features/learning/schemas/learningSchemas";
import type { Note } from "@/types/learning";
import { formatDuration } from "@/utils/format";

interface NotesTabProps {
  courseId: number;
  sectionId?: number;
  lectureId?: number;
  currentSecond: number;
  onSeek: (second: number) => void;
}

export function NotesTab({
  courseId,
  sectionId,
  lectureId,
  currentSecond,
  onSeek,
}: NotesTabProps) {
  const [selectedScope, setScope] = useState<"section" | "course">("section");
  const scope = sectionId === undefined ? "course" : selectedScope;
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);

  const targetId = scope === "section" ? sectionId : courseId;
  const notesQuery = useNotesQuery(scope, targetId);
  const createMutation = useCreateNoteMutation();
  const updateMutation = useUpdateNoteMutation();
  const deleteMutation = useDeleteNoteMutation();

  const { control, handleSubmit, reset } = useForm<NoteFormValues>({
    resolver: zodResolver(noteSchema),
    values: { content: editingNote?.content ?? "" },
  });

  const onSubmit = (values: NoteFormValues) => {
    if (editingNote) {
      updateMutation.mutate(
        {
          id: editingNote.id,
          second: editingNote.second,
          content: values.content,
        },
        {
          onSuccess: () => {
            setEditingNote(null);
            reset({ content: "" });
          },
        }
      );
      return;
    }

    if (!lectureId) return;
    createMutation.mutate(
      {
        lectureId,
        second: Math.floor(currentSecond),
        content: values.content,
      },
      {
        onSuccess: () => reset({ content: "" }),
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {editingNote
            ? `Editing note at ${formatDuration(editingNote.second)}`
            : `Add a note at ${formatDuration(currentSecond)}`}
        </p>

        <div className="flex gap-1.5">
          <Button
            type="button"
            size="sm"
            variant={scope === "section" ? "default" : "outline"}
            aria-pressed={scope === "section"}
            onClick={() => setScope("section")}
          >
            Current section
          </Button>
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

      {lectureId && (
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FieldGroup className="gap-3">
            <FormTextarea
              control={control}
              name="content"
              rows={3}
              placeholder="Write your note..."
              aria-label="Note content"
            />
            <div className="flex justify-end gap-2">
              {editingNote && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingNote(null)}
                >
                  Cancel
                </Button>
              )}
              <Button
                type="submit"
                size="sm"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {(createMutation.isPending || updateMutation.isPending) && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                {editingNote ? "Update note" : "Save note"}
              </Button>
            </div>
          </FieldGroup>
        </form>
      )}

      {notesQuery.isPending ? (
        <ListCardsSkeleton count={3} />
      ) : notesQuery.isLoadingError ? (
        <LoadErrorAlert
          title="Unable to load your notes."
          onRetry={notesQuery.refetch}
        />
      ) : notesQuery.data.length === 0 ? (
        <p className="text-sm text-muted-foreground">No notes yet.</p>
      ) : (
        <div className="space-y-3">
          {notesQuery.data.map((note) => (
            <div
              key={note.id}
              className="flex items-start justify-between gap-4 rounded-lg border bg-card p-4"
            >
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => onSeek(note.second)}
                  className="inline-flex items-center gap-1"
                >
                  <Badge variant="secondary">
                    <Clock className="mr-1 h-3 w-3" />
                    {formatDuration(note.second)}
                  </Badge>
                </button>
                <p className="whitespace-pre-line text-sm">{note.content}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setEditingNote(note)}
                  aria-label="Edit note"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => setNoteToDelete(note)}
                  aria-label="Delete note"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {noteToDelete && (
        <ConfirmDialog
          open
          onOpenChange={() => setNoteToDelete(null)}
          title="Delete this note?"
          description={`The note at ${formatDuration(noteToDelete.second)} will be deleted.`}
          confirmLabel="Delete note"
          destructive
          isPending={deleteMutation.isPending}
          onConfirm={() =>
            deleteMutation.mutate(noteToDelete.id, {
              onSuccess: () => setNoteToDelete(null),
            })
          }
        />
      )}
    </div>
  );
}
