import { useCartQuery } from "@/hooks/useCartQuery";

/** After "Buy now" the course is not in the cart. */
export function useHasCoursesInCart(enabled: boolean): boolean {
  const { data: cartItems = [] } = useCartQuery({
    enabled,
    refetchOnMount: "always",
  });
  return cartItems.some(
    (item) => !item.buyLater && item.availability === "AVAILABLE"
  );
}
