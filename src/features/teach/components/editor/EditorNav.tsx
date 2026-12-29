import { CoursePartNav } from "@/components/courses/CoursePartNav";
import {
  EDITOR_PARTS,
  editorPartHref,
  type EditorPart,
} from "@/features/teach/editorParts";
import { HIDDEN_BY_OPEN_ITEM } from "@/features/teach/openItem";
import { useMessages } from "@/i18n/LanguageProvider";

interface EditorNavProps {
  openPart: EditorPart;
  onOpen: (part: EditorPart) => void;
}

export function EditorNav({ openPart, onOpen }: EditorNavProps) {
  const { editor } = useMessages();

  return (
    <CoursePartNav
      parts={EDITOR_PARTS.map((part) => ({
        value: part,
        label: editor.parts[part],
        href: editorPartHref(part),
      }))}
      openPart={openPart}
      onOpen={onOpen}
      className={HIDDEN_BY_OPEN_ITEM}
    />
  );
}
