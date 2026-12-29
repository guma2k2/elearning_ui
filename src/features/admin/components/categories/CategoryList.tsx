import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { DropdownMenuItem } from "@/components/ui/DropdownMenu";
import type { CategoryBranch } from "@/features/admin/categoryTree";
import { RowMenu } from "@/features/admin/components/RowMenu";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Category } from "@/types/category";
import { cn } from "@/utils/cn";

const COLUMNS =
  "md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_96px_40px] md:gap-4";

interface CategoryListProps {
  /** With every category, also when the search leaves out some of them. */
  tree: readonly CategoryBranch[];
  branches: readonly CategoryBranch[];
  onEdit: (category: Category) => void;
  onAddInside: (parent: Category) => void;
  onDelete: (category: Category) => void;
}

export function CategoryList({
  tree,
  branches,
  onEdit,
  onAddInside,
  onDelete,
}: CategoryListProps) {
  const { admin } = useMessages();
  const texts = admin.categories;

  const renderRow = (category: Category, parent?: Category) => {
    const isShown = category.isPublish && (parent?.isPublish ?? true);
    const hasChildren = tree.some(
      (branch) =>
        branch.parent.id === category.id && branch.children.length > 0
    );
    return (
      <li
        key={category.id}
        className={`grid grid-cols-[minmax(0,1fr)_40px] items-center gap-x-3 gap-y-2 py-3.5 ${COLUMNS}`}
      >
        <h2
          className={cn(
            "min-w-0 break-words text-[15px] font-semibold leading-5",
            parent && "pl-6 font-normal"
          )}
        >
          <button
            type="button"
            onClick={() => onEdit(category)}
            className="max-w-full rounded-sm text-left hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {category.name}
          </button>
        </h2>
        <div
          className={cn(
            "col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 md:contents",
            parent && "pl-6"
          )}
        >
          <span
            className={cn(
              "min-w-0 break-words text-muted-foreground",
              !category.description && "max-md:hidden"
            )}
          >
            {category.description}
          </span>
          <span>
            <Badge variant={isShown ? "success" : "secondary"}>
              {isShown ? texts.shown : texts.hidden}
            </Badge>
          </span>
        </div>
        <RowMenu name={category.name}>
          <DropdownMenuItem onClick={() => onEdit(category)}>
            <Pencil className="h-4 w-4" />
            {admin.rows.edit}
          </DropdownMenuItem>
          {!parent && (
            <DropdownMenuItem onClick={() => onAddInside(category)}>
              <Plus className="h-4 w-4" />
              {texts.addInside}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            destructive
            disabled={hasChildren}
            onClick={() => onDelete(category)}
          >
            <Trash2 className="h-4 w-4" />
            {hasChildren ? texts.deleteInsideFirst : admin.rows.delete}
          </DropdownMenuItem>
        </RowMenu>
      </li>
    );
  };

  return (
    <div>
      <div
        aria-hidden
        className={`hidden border-b pb-3 text-xs text-muted-foreground md:grid ${COLUMNS}`}
      >
        <span>{texts.name}</span>
        <span>{texts.description}</span>
        <span>{texts.shown}</span>
      </div>
      <ul className="divide-y">
        {branches.flatMap(({ parent, children }) => [
          renderRow(parent),
          ...children.map((child) => renderRow(child, parent)),
        ])}
      </ul>
    </div>
  );
}
