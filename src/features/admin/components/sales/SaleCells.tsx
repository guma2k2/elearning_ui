import { Badge, type BadgeProps } from "@/components/ui/Badge";
import type { SaleStatus } from "@/features/admin/saleStatus";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Promotion } from "@/types/admin";

const STATUS_BADGES: Record<SaleStatus, BadgeProps["variant"]> = {
  planned: "warning",
  active: "success",
  usedUp: "secondary",
  ended: "secondary",
};

interface SaleCellsProps {
  sale: Pick<Promotion, "discountPercent" | "startTime" | "endTime">;
  status: SaleStatus;
}

/** Status, discount and period in a row of coupons or promotions. */
export function SaleCells({ sale, status }: SaleCellsProps) {
  const { sales } = useMessages().admin;
  const { formatDateTime } = useDateFormat();

  return (
    <>
      <span>
        <Badge variant={STATUS_BADGES[status]} className="whitespace-nowrap">
          {sales.statuses[status]}
        </Badge>
      </span>
      <span className="font-medium">{sale.discountPercent}%</span>
      <span className="text-muted-foreground">
        {formatDateTime(sale.startTime)} <br className="max-md:hidden" />
        {sales.until(formatDateTime(sale.endTime))}
      </span>
    </>
  );
}
