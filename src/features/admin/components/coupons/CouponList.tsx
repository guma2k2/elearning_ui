import { Ban, Pencil, Trash2 } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/DropdownMenu";
import type { CouponAction } from "@/features/admin/api/couponsApi";
import { SaleCells } from "@/features/admin/components/sales/SaleCells";
import { SaleMenu } from "@/features/admin/components/sales/SaleMenu";
import { canEndCoupon, getCouponStatus } from "@/features/admin/saleStatus";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminCoupon } from "@/types/admin";

const COLUMNS =
  "md:grid-cols-[minmax(0,1fr)_96px_72px_minmax(0,1.1fr)_104px_40px] md:gap-4";

interface CouponListProps {
  coupons: readonly AdminCoupon[];
  onEdit: (coupon: AdminCoupon) => void;
  onAction: (coupon: AdminCoupon, action: CouponAction) => void;
}

export function CouponList({ coupons, onEdit, onAction }: CouponListProps) {
  const { admin } = useMessages();
  const texts = admin.coupons;

  return (
    <div>
      <div
        aria-hidden
        className={`hidden border-b pb-3 text-xs text-muted-foreground md:grid ${COLUMNS}`}
      >
        <span>{texts.code}</span>
        <span>{admin.sales.status}</span>
        <span>{admin.sales.discount}</span>
        <span>{admin.sales.period}</span>
        <span>{texts.used}</span>
      </div>
      <ul className="divide-y">
        {coupons.map((coupon) => {
          const { id, code, maxUses, usedCount } = coupon;
          return (
            <li
              key={id}
              className={`grid grid-cols-[minmax(0,1fr)_40px] items-center gap-x-3 gap-y-2 py-3.5 ${COLUMNS}`}
            >
              <h2 className="min-w-0 break-words text-[15px] font-semibold leading-5">
                <button
                  type="button"
                  onClick={() => onEdit(coupon)}
                  className="max-w-full rounded-sm text-left hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {code}
                </button>
              </h2>
              <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums md:contents">
                <SaleCells sale={coupon} status={getCouponStatus(coupon)} />
                <span>
                  <span className="md:hidden">{texts.used} </span>
                  {maxUses === null
                    ? texts.usedWithoutLimit(usedCount)
                    : texts.usedOf(usedCount, maxUses)}
                </span>
              </div>
              <SaleMenu name={code}>
                <DropdownMenuItem onClick={() => onEdit(coupon)}>
                  <Pencil className="h-4 w-4" />
                  {admin.sales.edit}
                </DropdownMenuItem>
                {canEndCoupon(coupon) && (
                  <DropdownMenuItem
                    destructive
                    onClick={() => onAction(coupon, "end")}
                  >
                    <Ban className="h-4 w-4" />
                    {texts.endNow}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  destructive
                  disabled={usedCount > 0}
                  onClick={() => onAction(coupon, "delete")}
                >
                  <Trash2 className="h-4 w-4" />
                  {usedCount > 0 ? texts.usedCannotDelete : admin.sales.delete}
                </DropdownMenuItem>
              </SaleMenu>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
