/** Rounds the discount down like the API. Use it for each course, not for a sum. */
export function applyCoupon(price: number, discountPercent: number): number {
  return price - Math.floor((price * discountPercent) / 100);
}
