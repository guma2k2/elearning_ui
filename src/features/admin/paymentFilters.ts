import { ADMIN_ROUTES } from "@/utils/constants";
import { getPageParam, getParam, type SearchParams } from "@/utils/listParams";

export const PAYMENT_VIEWS = ["check", "transfers"] as const;

export type PaymentView = (typeof PAYMENT_VIEWS)[number];

const DEFAULT_VIEW: PaymentView = "check";

export interface PaymentFilters {
  view: PaymentView;
  pageNum: number;
}

/** Reads the filters from the address and ignores unknown values. */
export function parsePaymentFilters(params: SearchParams): PaymentFilters {
  const view = getParam(params, "view");
  return {
    view: PAYMENT_VIEWS.find((value) => value === view) ?? DEFAULT_VIEW,
    pageNum: getPageParam(params),
  };
}

/** Leads to the list of an entry, by the kind that the API uses in its emails. */
export function findPaymentKindRoute(params: SearchParams): string | undefined {
  switch (getParam(params, "kind")) {
    case "REFUND":
      return ADMIN_ROUTES.REFUNDS;
    case "REVIEW":
      return paymentsRoute({ view: "check", pageNum: 0 });
    case "TRANSACTION":
      return paymentsRoute({ view: "transfers", pageNum: 0 });
  }
}

export function paymentsRoute({ view, pageNum }: PaymentFilters): string {
  const params = new URLSearchParams();
  if (view !== DEFAULT_VIEW) params.set("view", view);
  if (pageNum > 0) params.set("pageNum", String(pageNum));
  return params.size > 0
    ? `${ADMIN_ROUTES.PAYMENTS}?${params.toString()}`
    : ADMIN_ROUTES.PAYMENTS;
}
