import Link from "next/link";
import { BookOpen, Pencil, Trash2 } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/DropdownMenu";
import { SaleCells } from "@/features/admin/components/sales/SaleCells";
import { SaleMenu } from "@/features/admin/components/sales/SaleMenu";
import { getPromotionStatus } from "@/features/admin/saleStatus";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Promotion } from "@/types/admin";
import { adminPromotionAssignRoute } from "@/utils/constants";

const COLUMNS =
  "md:grid-cols-[minmax(0,1fr)_96px_72px_minmax(0,1.1fr)_40px] md:gap-4";

interface PromotionListProps {
  promotions: readonly Promotion[];
  onEdit: (promotion: Promotion) => void;
  onDelete: (promotion: Promotion) => void;
}

export function PromotionList({
  promotions,
  onEdit,
  onDelete,
}: PromotionListProps) {
  const { admin } = useMessages();
  const texts = admin.promotions;

  return (
    <div>
      <div
        aria-hidden
        className={`hidden border-b pb-3 text-xs text-muted-foreground md:grid ${COLUMNS}`}
      >
        <span>{texts.name}</span>
        <span>{admin.sales.status}</span>
        <span>{admin.sales.discount}</span>
        <span>{admin.sales.period}</span>
      </div>
      <ul className="divide-y">
        {promotions.map((promotion) => (
          <li
            key={promotion.id}
            className={`grid grid-cols-[minmax(0,1fr)_40px] items-center gap-x-3 gap-y-2 py-3.5 ${COLUMNS}`}
          >
            <h2 className="min-w-0 break-words text-[15px] font-semibold leading-5">
              <Link
                href={adminPromotionAssignRoute(promotion.id)}
                className="rounded-sm hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {promotion.name}
              </Link>
            </h2>
            <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums md:contents">
              <SaleCells
                sale={promotion}
                status={getPromotionStatus(promotion)}
              />
            </div>
            <SaleMenu name={promotion.name}>
              <DropdownMenuItem asChild>
                <Link href={adminPromotionAssignRoute(promotion.id)}>
                  <BookOpen className="h-4 w-4" />
                  {texts.chooseCourses}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(promotion)}>
                <Pencil className="h-4 w-4" />
                {admin.sales.edit}
              </DropdownMenuItem>
              <DropdownMenuItem
                destructive
                onClick={() => onDelete(promotion)}
              >
                <Trash2 className="h-4 w-4" />
                {admin.sales.delete}
              </DropdownMenuItem>
            </SaleMenu>
          </li>
        ))}
      </ul>
    </div>
  );
}
