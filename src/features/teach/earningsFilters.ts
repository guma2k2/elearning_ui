import { ADMIN_ROUTES } from "@/utils/constants";
import { getPageParam, getParam, type SearchParams } from "@/utils/listParams";

export const EARNINGS_VIEWS = ["sales", "payouts"] as const;

export type EarningsView = (typeof EARNINGS_VIEWS)[number];

const DEFAULT_VIEW: EarningsView = "sales";

export interface EarningsFilters {
  view: EarningsView;
  pageNum: number;
}

/** Reads the filters from the address and ignores unknown values. */
export function parseEarningsFilters(params: SearchParams): EarningsFilters {
  const view = getParam(params, "view");
  return {
    view: EARNINGS_VIEWS.find((value) => value === view) ?? DEFAULT_VIEW,
    pageNum: getPageParam(params),
  };
}

export function earningsRoute({ view, pageNum }: EarningsFilters): string {
  const params = new URLSearchParams();
  if (view !== DEFAULT_VIEW) params.set("view", view);
  if (pageNum > 0) params.set("pageNum", String(pageNum));
  return params.size > 0
    ? `${ADMIN_ROUTES.EARNINGS}?${params.toString()}`
    : ADMIN_ROUTES.EARNINGS;
}
