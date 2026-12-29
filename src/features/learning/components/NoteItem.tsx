import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  useDeleteNoteMutation,
  useUpdateNoteMutation,
} from "@/features/learning/api/learningApi";
import { PostForm } from "@/features/learning/components/PostForm";
import { MAX_NOTE_LENGTH } from "@/features/learning/schemas/learningSchemas";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Note } from "@/types/learning";
import { formatDuration } from "@/utils/format";

interface NoteItemProps {
  note: Note;
  isFromOtherLesson: boolean;
  onOpen: () => void;
}

export function NoteItem({ note, isFromOtherLesson, onOpen }: NoteItemProps) {
  const { notes: texts } = useMessages();
  const updateMutation = useUpdateNoteMutation();
  const deleteMutation = useDeleteNoteMutation();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const time = formatDuration(note.second);

  const closeForm = () => {
    updateMutation.reset();
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <li className="border-t py-3.5">
        <PostForm
          label={texts.editAt(time)}
          submitLabel={texts.save}
          maxLength={MAX_NOTE_LENGTH}
          defaultContent={note.content}
          isPending={updateMutation.isPending}
          error={updateMutation.error}
          onSubmit={(content) =>
            updateMutation.mutate(
              { id: note.id, second: note.second, content },
              { onSuccess: closeForm }
            )
          }
          onCancel={closeForm}
        />
      </li>
    );
  }

  return (
    <li className="flex items-start gap-3 border-t py-3.5 text-sm">
      <button
        type="button"
        onClick={onOpen}
        aria-label={
          isFromOtherLesson
            ? texts.goToLesson(time, note.lectureTitle)
            : texts.goTo(time)
        }
        className="h-8 shrink-0 rounded-full border border-input px-2.5 font-medium tabular-nums hover:border-primary hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        {time}
      </button>
      <div className="min-w-0 flex-1 break-words pt-1.5">
        {isFromOtherLesson && (
          <p className="text-xs text-muted-foreground">{note.lectureTitle}</p>
        )}
        <p className="whitespace-pre-line">{note.content}</p>
      </div>
      <div className="flex shrink-0">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-9 w-9 text-muted-foreground"
          onClick={() => setIsEditing(true)}
          aria-label={texts.editAt(time)}
        >
          <Pencil className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-9 w-9 text-muted-foreground"
          onClick={() => setIsDeleting(true)}
          aria-label={texts.deleteAt(time)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {isDeleting && (
        <ConfirmDialog
          open
          onOpenChange={setIsDeleting}
          title={texts.deleteTitle}
          description={texts.deleteText(time)}
          confirmLabel={texts.delete}
          destructive
          isPending={deleteMutation.isPending}
          onConfirm={() =>
            deleteMutation.mutate(note.id, {
              onSettled: () => setIsDeleting(false),
            })
          }
        />
      )}
    </li>
  );
}
