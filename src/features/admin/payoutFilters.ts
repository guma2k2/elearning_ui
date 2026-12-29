import { ADMIN_ROUTES } from "@/utils/constants";
import { getPageParam, getParam, type SearchParams } from "@/utils/listParams";

export const PAYOUT_VIEWS = ["due", "paid"] as const;

export type PayoutView = (typeof PAYOUT_VIEWS)[number];

const DEFAULT_VIEW: PayoutView = "due";

const MONTH_COUNT = 3;

/** The API accepts a month when it is over everywhere, from 12:00 UTC on the 1st. */
const HOURS_UNTIL_OVER = 12;

export interface PayoutFilters {
  view: PayoutView;
  /** "yyyy-MM". Undefined is the newest one. */
  month?: string;
  pageNum: number;
}

/** The last months that the API accepts, as "yyyy-MM", newest first. */
export function getPayoutMonths(now: Date): string[] {
  const current = new Date(now);
  current.setUTCHours(current.getUTCHours() - HOURS_UNTIL_OVER);

  return Array.from({ length: MONTH_COUNT }, (_, index) =>
    new Date(
      Date.UTC(current.getUTCFullYear(), current.getUTCMonth() - 1 - index)
    )
      .toISOString()
      .slice(0, 7)
  );
}

/** Reads the filters from the address and ignores unknown values. */
export function parsePayoutFilters(
  params: SearchParams,
  months: readonly string[]
): PayoutFilters {
  const view = getParam(params, "view");
  const month = getParam(params, "month");
  return {
    view: PAYOUT_VIEWS.find((value) => value === view) ?? DEFAULT_VIEW,
    month: months.find((value) => value === month),
    pageNum: getPageParam(params),
  };
}

export function payoutsRoute({ view, month, pageNum }: PayoutFilters): string {
  const params = new URLSearchParams();
  if (view !== DEFAULT_VIEW) params.set("view", view);
  if (month) params.set("month", month);
  if (pageNum > 0) params.set("pageNum", String(pageNum));
  return params.size > 0
    ? `${ADMIN_ROUTES.PAYOUTS}?${params.toString()}`
    : ADMIN_ROUTES.PAYOUTS;
}
