"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Percent, Plus } from "lucide-react";
import { EmptyPanel } from "@/components/EmptyPanel";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Button } from "@/components/ui/Button";
import { PaginationBar } from "@/components/ui/PaginationBar";
import { usePromotionsQuery } from "@/features/admin/api/promotionsApi";
import { DeletePromotionDialog } from "@/features/admin/components/promotions/DeletePromotionDialog";
import { PromotionDialog } from "@/features/admin/components/promotions/PromotionDialog";
import { PromotionList } from "@/features/admin/components/promotions/PromotionList";
import { useLastPage } from "@/hooks/useLastPage";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Promotion } from "@/types/admin";
import { ADMIN_ROUTES } from "@/utils/constants";
import { pageRoute } from "@/utils/listParams";

type OpenDialog =
  | { kind: "form"; promotion?: Promotion }
  | { kind: "delete"; promotion: Promotion };

const getPageRoute = (pageNum: number) =>
  pageRoute(ADMIN_ROUTES.PROMOTIONS, pageNum);

export function PromotionsView({ pageNum }: { pageNum: number }) {
  const router = useRouter();
  const { admin } = useMessages();
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const promotionsQuery = usePromotionsQuery(pageNum);
  const isMoving = useLastPage(promotionsQuery.data, getPageRoute);
  const closeDialog = () => setDialog(null);

  const renderPromotions = () => {
    if (promotionsQuery.isPending || isMoving) {
      return <ListCardsSkeleton count={4} />;
    }
    if (promotionsQuery.isLoadingError) {
      return (
        <LoadErrorAlert
          title={admin.promotions.loadFailed}
          onRetry={promotionsQuery.refetch}
        />
      );
    }

    const { content, pageNumber, totalElements, totalPages } =
      promotionsQuery.data;
    if (content.length === 0) {
      return (
        <EmptyPanel
          icon={Percent}
          title={admin.promotions.none}
          text={admin.promotions.noneText}
        />
      );
    }

    return (
      <>
        <PromotionList
          promotions={content}
          onEdit={(promotion) => setDialog({ kind: "form", promotion })}
          onDelete={(promotion) => setDialog({ kind: "delete", promotion })}
        />
        {totalPages > 1 && (
          <PaginationBar
            pageNum={pageNumber}
            totalPages={totalPages}
            totalElements={totalElements}
            onPageChange={(nextPage) => router.push(getPageRoute(nextPage))}
          />
        )}
      </>
    );
  };

  return (
    <div className="flex flex-col gap-6 pb-8 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">
          {admin.menu.promotions}
        </h1>
        <Button type="button" onClick={() => setDialog({ kind: "form" })}>
          <Plus className="h-4 w-4" />
          {admin.promotions.new}
        </Button>
      </div>
      {renderPromotions()}

      {dialog?.kind === "form" && (
        <PromotionDialog promotion={dialog.promotion} onClose={closeDialog} />
      )}
      {dialog?.kind === "delete" && (
        <DeletePromotionDialog
          promotion={dialog.promotion}
          onClose={closeDialog}
        />
      )}
    </div>
  );
}
