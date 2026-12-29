import Link from "next/link";
import {
  EDITOR_PARTS,
  editorPartHref,
  type EditorPart,
} from "@/features/teach/editorParts";
import { HIDDEN_BY_OPEN_ITEM } from "@/features/teach/openItem";
import { useMessages } from "@/i18n/LanguageProvider";
import { cn } from "@/utils/cn";

/** On a phone, the open part can be outside of the visible part of the row. */
function scrollIntoRow(link: HTMLAnchorElement | null) {
  link?.scrollIntoView({ block: "nearest", inline: "center" });
}

interface EditorNavProps {
  openPart: EditorPart;
  onOpen: (part: EditorPart) => void;
}

export function EditorNav({ openPart, onOpen }: EditorNavProps) {
  const { editor, teach } = useMessages();

  return (
    <nav
      aria-label={teach.course}
      className={cn(
        "-mx-4 flex gap-1 overflow-x-auto border-b px-4 pt-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8",
        HIDDEN_BY_OPEN_ITEM
      )}
    >
      {EDITOR_PARTS.map((part) => {
        const isOpen = part === openPart;
        return (
          <Link
            key={part}
            ref={isOpen ? scrollIntoRow : undefined}
            href={editorPartHref(part)}
            prefetch={false}
            // A navigation would load the page again and lose what was typed.
            onNavigate={(event) => {
              event.preventDefault();
              onOpen(part);
            }}
            aria-current={isOpen ? "page" : undefined}
            className={cn(
              "inline-flex h-11 shrink-0 items-center whitespace-nowrap border-b-2 border-transparent px-3 font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              isOpen && "border-primary text-primary hover:text-primary"
            )}
          >
            {editor.parts[part]}
          </Link>
        );
      })}
    </nav>
  );
}
