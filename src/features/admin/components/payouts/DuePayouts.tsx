import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PagedList } from "@/components/PagedList";
import { Label } from "@/components/ui/Label";
import { Select } from "@/components/ui/Select";
import {
  useDuePayoutsQuery,
  useFindDuePayoutMutation,
} from "@/features/admin/api/payoutsApi";
import { DuePayoutList } from "@/features/admin/components/payouts/DuePayoutList";
import { PayDialog } from "@/features/admin/components/payouts/PayDialog";
import { payoutsRoute } from "@/features/admin/payoutFilters";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { DuePayout } from "@/types/payout";
import { formatMonth } from "@/utils/format";

interface DuePayoutsProps {
  month: string;
  months: readonly string[];
  pageNum: number;
}

export function DuePayouts({ month, months, pageNum }: DuePayoutsProps) {
  const router = useRouter();
  const { admin, apiErrors, sales, teach } = useMessages();
  const texts = admin.payouts;
  const query = useDuePayoutsQuery(month, pageNum);
  const findDue = useFindDuePayoutMutation(month);
  const findOnce = useSubmitOnce(findDue.isPending);
  const [openDue, setOpenDue] = useState<DuePayout | null>(null);

  const open = (due: DuePayout) =>
    findOnce(() =>
      findDue.mutate(due, {
        onSuccess: (current) => {
          if (!current) {
            toast.info(texts.dialog.alreadyPaid(due.fullName));
          } else if (!current.account) {
            toast.error(apiErrors.payout_account_missing);
          } else {
            setOpenDue(current);
          }
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, teach.tryLater, apiErrors)),
      })
    );

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Label htmlFor="month">{texts.until}</Label>
        <div className="w-44">
          <Select
            id="month"
            value={month}
            onChange={(event) =>
              router.push(
                payoutsRoute({
                  view: "due",
                  month: event.target.value,
                  pageNum: 0,
                })
              )
            }
            options={months.map((value) => ({
              value,
              label: formatMonth(value, sales),
            }))}
          />
        </div>
        <p className="text-muted-foreground">{texts.earlierMonths}</p>
      </div>
      <PagedList
        query={query}
        getPageRoute={(page) =>
          payoutsRoute({ view: "due", month, pageNum: page })
        }
        texts={texts.due}
      >
        {(payouts) => (
          <DuePayoutList
            payouts={payouts}
            checkedId={
              findDue.isPending ? findDue.variables.instructorId : undefined
            }
            onPay={open}
          />
        )}
      </PagedList>
      {openDue && (
        <PayDialog
          opened={openDue}
          month={month}
          onClose={() => setOpenDue(null)}
        />
      )}
    </>
  );
}
