import { create } from "zustand";

interface OrderRefusal {
  error: unknown;
  removedCoupon?: string;
}

interface OrderRefusalState {
  refusal: OrderRefusal | null;
  setRefusal: (refusal: OrderRefusal | null) => void;
}

/** Takes the reason of a refused order from the checkout to the cart. */
export const useOrderRefusalStore = create<OrderRefusalState>((set) => ({
  refusal: null,
  setRefusal: (refusal) => set({ refusal }),
}));
