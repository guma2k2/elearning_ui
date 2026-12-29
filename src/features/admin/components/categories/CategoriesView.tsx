"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { FolderTree, Plus, Search, SearchX } from "lucide-react";
import { EmptyPanel } from "@/components/EmptyPanel";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useCategoriesQuery } from "@/features/admin/api/categoriesApi";
import {
  buildCategoryTree,
  searchCategoryTree,
} from "@/features/admin/categoryTree";
import { CategoryDialog } from "@/features/admin/components/categories/CategoryDialog";
import { CategoryList } from "@/features/admin/components/categories/CategoryList";
import { DeleteCategoryDialog } from "@/features/admin/components/categories/DeleteCategoryDialog";
import { useLanguage, useMessages } from "@/i18n/LanguageProvider";
import type { Category } from "@/types/category";
import { ADMIN_ROUTES } from "@/utils/constants";
import { pageRoute } from "@/utils/listParams";

type OpenDialog =
  | { kind: "form"; category?: Category; parentId?: number }
  | { kind: "delete"; category: Category };

export function CategoriesView() {
  const { admin } = useMessages();
  const language = useLanguage();
  const texts = admin.categories;
  const searchParams = useSearchParams();
  const [keyword, setKeyword] = useState(searchParams.get("keyword") ?? "");
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const categoriesQuery = useCategoriesQuery();
  const tree = buildCategoryTree(categoriesQuery.data ?? [], language);
  const closeDialog = () => setDialog(null);

  const search = (nextKeyword: string) => {
    setKeyword(nextKeyword);
    // The list is already here, so the server does not have to answer.
    window.history.replaceState(
      null,
      "",
      pageRoute(ADMIN_ROUTES.CATEGORIES, 0, nextKeyword.trim())
    );
  };

  const renderCategories = () => {
    if (categoriesQuery.isPending) return <ListCardsSkeleton count={4} />;
    if (categoriesQuery.isLoadingError) {
      return (
        <LoadErrorAlert
          title={texts.loadFailed}
          onRetry={categoriesQuery.refetch}
        />
      );
    }
    if (tree.length === 0) {
      return (
        <EmptyPanel
          icon={FolderTree}
          title={texts.none}
          text={texts.noneText}
        />
      );
    }

    const branches = searchCategoryTree(tree, keyword);
    if (branches.length === 0) {
      return (
        <EmptyPanel
          icon={SearchX}
          title={texts.notFound}
          text={texts.notFoundText}
        />
      );
    }
    return (
      <CategoryList
        tree={tree}
        branches={branches}
        onEdit={(category) => setDialog({ kind: "form", category })}
        onAddInside={({ id }) => setDialog({ kind: "form", parentId: id })}
        onDelete={(category) => setDialog({ kind: "delete", category })}
      />
    );
  };

  return (
    <div className="flex flex-col gap-6 pb-8 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">
          {admin.menu.categories}
        </h1>
        <Button type="button" onClick={() => setDialog({ kind: "form" })}>
          <Plus className="h-4 w-4" />
          {texts.new}
        </Button>
      </div>
      <div
        role="search"
        className="flex h-11 w-full max-w-[400px] items-center rounded-lg bg-muted pl-3.5 focus-within:ring-2 focus-within:ring-ring"
      >
        <Search
          className="h-[18px] w-[18px] shrink-0 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          value={keyword}
          onChange={(event) => search(event.target.value)}
          placeholder={texts.search}
          aria-label={texts.search}
          className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
        />
      </div>
      {renderCategories()}

      {dialog?.kind === "form" && (
        <CategoryDialog
          category={dialog.category}
          parentId={dialog.parentId}
          tree={tree}
          onClose={closeDialog}
        />
      )}
      {dialog?.kind === "delete" && (
        <DeleteCategoryDialog
          category={dialog.category}
          onClose={closeDialog}
        />
      )}
    </div>
  );
}
