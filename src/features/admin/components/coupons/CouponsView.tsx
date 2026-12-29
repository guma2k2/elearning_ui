"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Tag } from "lucide-react";
import { EmptyPanel } from "@/components/EmptyPanel";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Button } from "@/components/ui/Button";
import { PaginationBar } from "@/components/ui/PaginationBar";
import {
  useCouponsQuery,
  type CouponAction,
} from "@/features/admin/api/couponsApi";
import { CouponActionDialog } from "@/features/admin/components/coupons/CouponActionDialog";
import { CouponDialog } from "@/features/admin/components/coupons/CouponDialog";
import { CouponList } from "@/features/admin/components/coupons/CouponList";
import { useLastPage } from "@/hooks/useLastPage";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminCoupon } from "@/types/admin";
import { ADMIN_ROUTES } from "@/utils/constants";
import { pageRoute } from "@/utils/listParams";

type OpenDialog =
  | { kind: "form"; coupon?: AdminCoupon }
  | { kind: "action"; coupon: AdminCoupon; action: CouponAction };

const getPageRoute = (pageNum: number) =>
  pageRoute(ADMIN_ROUTES.COUPONS, pageNum);

export function CouponsView({ pageNum }: { pageNum: number }) {
  const router = useRouter();
  const { admin } = useMessages();
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const couponsQuery = useCouponsQuery(pageNum);
  const isMoving = useLastPage(couponsQuery.data, getPageRoute);
  const closeDialog = () => setDialog(null);

  const renderCoupons = () => {
    if (couponsQuery.isPending || isMoving) {
      return <ListCardsSkeleton count={4} />;
    }
    if (couponsQuery.isLoadingError) {
      return (
        <LoadErrorAlert
          title={admin.coupons.loadFailed}
          onRetry={couponsQuery.refetch}
        />
      );
    }

    const { content, pageNumber, totalElements, totalPages } =
      couponsQuery.data;
    if (content.length === 0) {
      return (
        <EmptyPanel
          icon={Tag}
          title={admin.coupons.none}
          text={admin.coupons.noneText}
        />
      );
    }

    return (
      <>
        <CouponList
          coupons={content}
          onEdit={(coupon) => setDialog({ kind: "form", coupon })}
          onAction={(coupon, action) =>
            setDialog({ kind: "action", coupon, action })
          }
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
          {admin.menu.coupons}
        </h1>
        <Button type="button" onClick={() => setDialog({ kind: "form" })}>
          <Plus className="h-4 w-4" />
          {admin.coupons.new}
        </Button>
      </div>
      {renderCoupons()}

      {dialog?.kind === "form" && (
        <CouponDialog coupon={dialog.coupon} onClose={closeDialog} />
      )}
      {dialog?.kind === "action" && (
        <CouponActionDialog
          coupon={dialog.coupon}
          action={dialog.action}
          onClose={closeDialog}
        />
      )}
    </div>
  );
}
