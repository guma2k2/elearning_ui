import { z } from "zod";
import type { Messages } from "@/i18n/en";
import { ADMIN_ROUTES, ORDER_STATUS } from "@/utils/constants";
import { getPageParam, getParam, type SearchParams } from "@/utils/listParams";

export const ORDER_VIEWS = ["all", "waiting", "paid", "failed"] as const;

export type OrderView = (typeof ORDER_VIEWS)[number];

const DEFAULT_VIEW: OrderView = "all";

/** The API returns every status without one. */
export const ORDER_VIEW_STATUSES = {
  all: undefined,
  waiting: ORDER_STATUS.PENDING,
  paid: ORDER_STATUS.SUCCESS,
  failed: ORDER_STATUS.FAILURE,
} as const satisfies Record<OrderView, string | undefined>;

const orderIdSchema = z.union([z.literal(""), z.uuid()]);
const daySchema = z.union([z.literal(""), z.iso.date()]);

export function createOrderSearchSchema({ admin }: Messages) {
  return z
    .object({
      orderId: z.string().trim(),
      from: z.string(),
      to: z.string(),
    })
    .refine(({ orderId }) => orderIdSchema.safeParse(orderId).success, {
      message: admin.orders.fullId,
      path: ["orderId"],
    })
    .refine(({ from, to }) => !from || !to || from <= to, {
      message: admin.orders.daysOrder,
      path: ["to"],
    });
}

export type OrderSearch = z.infer<ReturnType<typeof createOrderSearchSchema>>;

export interface OrderFilters extends OrderSearch {
  view: OrderView;
  pageNum: number;
}

export const EMPTY_SEARCH: OrderSearch = { orderId: "", from: "", to: "" };

/** Reads the filters from the address and ignores unknown values. */
export function parseOrderFilters(params: SearchParams): OrderFilters {
  const view = getParam(params, "view");
  const from = daySchema.catch("").parse(getParam(params, "from"));
  const to = daySchema.catch("").parse(getParam(params, "to"));
  return {
    view: ORDER_VIEWS.find((value) => value === view) ?? DEFAULT_VIEW,
    orderId: orderIdSchema.catch("").parse(getParam(params, "orderId")),
    from,
    to: to < from ? "" : to,
    pageNum: getPageParam(params),
  };
}

export function ordersRoute({
  view,
  pageNum,
  orderId,
  from,
  to,
}: OrderFilters): string {
  const params = new URLSearchParams();
  if (view !== DEFAULT_VIEW) params.set("view", view);
  if (orderId) params.set("orderId", orderId);
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  if (pageNum > 0) params.set("pageNum", String(pageNum));
  return params.size > 0
    ? `${ADMIN_ROUTES.ORDERS}?${params.toString()}`
    : ADMIN_ROUTES.ORDERS;
}
