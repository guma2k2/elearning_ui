import { useState } from "react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import {
  useCreateNoteMutation,
  useNotesQuery,
  type NoteScope,
} from "@/features/learning/api/learningApi";
import { NoteItem } from "@/features/learning/components/NoteItem";
import { PostForm } from "@/features/learning/components/PostForm";
import { ScopeChips } from "@/features/learning/components/ScopeChips";
import { MAX_NOTE_LENGTH } from "@/features/learning/schemas/learningSchemas";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Note } from "@/types/learning";
import { formatDuration } from "@/utils/format";

interface NewNoteFormProps {
  lectureId: number;
  currentSecond: number;
}

/** Needs a key per lesson, because the time belongs to its video. */
function NewNoteForm({ lectureId, currentSecond }: NewNoteFormProps) {
  const { notes: texts } = useMessages();
  const createMutation = useCreateNoteMutation();
  // The time when the student started to write. The video plays on meanwhile.
  const [startSecond, setStartSecond] = useState<number | null>(null);
  const second = startSecond ?? Math.floor(currentSecond);

  return (
    <PostForm
      label={texts.newAt(formatDuration(second))}
      placeholder={texts.placeholder}
      submitLabel={texts.save}
      maxLength={MAX_NOTE_LENGTH}
      isPending={createMutation.isPending}
      error={createMutation.error}
      onContentInput={(content) => setStartSecond(content ? second : null)}
      onSubmit={(content, reset) =>
        createMutation.mutate(
          { lectureId, second, content },
          {
            onSuccess: () => {
              reset();
              setStartSecond(null);
            },
          }
        )
      }
    />
  );
}

interface NotesTabProps {
  courseId: number;
  /** Left out in a course without lessons. */
  sectionId: number | undefined;
  lectureId: number | undefined;
  hasVideo: boolean;
  currentSecond: number;
  onOpen: (note: Note) => void;
}

export function NotesTab({
  courseId,
  sectionId,
  lectureId,
  hasVideo,
  currentSecond,
  onOpen,
}: NotesTabProps) {
  const { learning, notes: texts } = useMessages();
  const [selectedScope, setSelectedScope] = useState<NoteScope>("section");
  const scope = sectionId === undefined ? "course" : selectedScope;
  const notesQuery = useNotesQuery(
    scope,
    scope === "section" && sectionId !== undefined ? sectionId : courseId
  );

  return (
    <div className="space-y-5">
      {hasVideo && lectureId !== undefined && (
        <NewNoteForm
          key={lectureId}
          lectureId={lectureId}
          currentSecond={currentSecond}
        />
      )}

      {sectionId !== undefined && (
        <ScopeChips
          label={texts.scope}
          options={[
            { value: "section", label: learning.thisSection },
            { value: "course", label: learning.wholeCourse },
          ]}
          value={scope}
          onChange={setSelectedScope}
        />
      )}

      {notesQuery.isPending ? (
        <ListCardsSkeleton count={3} />
      ) : notesQuery.isLoadingError ? (
        <LoadErrorAlert title={texts.loadFailed} onRetry={notesQuery.refetch} />
      ) : notesQuery.data.length === 0 ? (
        <p className="text-sm text-muted-foreground">{texts.empty}</p>
      ) : (
        <ul>
          {notesQuery.data.map((note) => (
            <NoteItem
              key={note.id}
              note={note}
              isFromOtherLesson={note.lectureId !== lectureId}
              onOpen={() => onOpen(note)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
