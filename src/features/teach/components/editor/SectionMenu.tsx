import { ArrowDown, ArrowUp, Ellipsis, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DropdownMenu, DropdownMenuItem } from "@/components/ui/DropdownMenu";
import { useMessages } from "@/i18n/LanguageProvider";

interface SectionMenuProps {
  /** From 1. */
  place: number;
  isLast: boolean;
  hasContent: boolean;
  onEdit: () => void;
  onMove: (by: -1 | 1) => void;
  onDelete: () => void;
}

export function SectionMenu({
  place,
  isLast,
  hasContent,
  onEdit,
  onMove,
  onDelete,
}: SectionMenuProps) {
  const { editor } = useMessages();
  const label = editor.sectionActions(place);

  return (
    <DropdownMenu
      label={label}
      trigger={
        <Button type="button" variant="ghost" size="icon" aria-label={label}>
          <Ellipsis className="h-[18px] w-[18px]" />
        </Button>
      }
    >
      <DropdownMenuItem onClick={onEdit}>
        <Pencil className="h-4 w-4" />
        {editor.editSection}
      </DropdownMenuItem>
      <DropdownMenuItem disabled={place === 1} onClick={() => onMove(-1)}>
        <ArrowUp className="h-4 w-4" />
        {editor.moveUp}
      </DropdownMenuItem>
      <DropdownMenuItem disabled={isLast} onClick={() => onMove(1)}>
        <ArrowDown className="h-4 w-4" />
        {editor.moveDown}
      </DropdownMenuItem>
      <DropdownMenuItem destructive disabled={hasContent} onClick={onDelete}>
        <Trash2 className="h-4 w-4" />
        {hasContent ? editor.deleteLessonsFirst : editor.deleteSection}
      </DropdownMenuItem>
    </DropdownMenu>
  );
}
