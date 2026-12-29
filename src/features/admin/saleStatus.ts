import type { AdminCoupon, Promotion } from "@/types/admin";

export type SaleStatus = "planned" | "active" | "usedUp" | "ended";

type SalePeriod = Pick<Promotion, "startTime" | "endTime">;

function hasPassed(time: string): boolean {
  return Date.parse(time) <= Date.now();
}

export function getPromotionStatus({
  startTime,
  endTime,
}: SalePeriod): SaleStatus {
  if (hasPassed(endTime)) return "ended";
  return hasPassed(startTime) ? "active" : "planned";
}

export function getCouponStatus(coupon: AdminCoupon): SaleStatus {
  const status = getPromotionStatus(coupon);
  const isUsedUp =
    coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses;
  return isUsedUp && status !== "ended" ? "usedUp" : status;
}

export function canEndCoupon(coupon: AdminCoupon): boolean {
  return hasPassed(coupon.startTime) && !hasPassed(coupon.endTime);
}
