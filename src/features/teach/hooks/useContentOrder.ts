import { useState } from "react";
import {
  applyOrder,
  findPlace,
  getOrder,
  isSameOrder,
  moveInOrder,
  type ContentOrder,
} from "@/features/teach/contentOrder";
import type { Section } from "@/types/course";

/** Keeps a new order in the page until it is saved. */
export function useContentOrder(stored: Section[]) {
  const [order, setOrder] = useState<ContentOrder | null>(null);
  const [movedKey, setMovedKey] = useState<string | null>(null);
  const sections = applyOrder(stored, order);

  const move = (key: string, by: number) => {
    setOrder((current) => {
      const next = moveInOrder(getOrder(applyOrder(stored, current)), key, by);
      return isSameOrder(next, getOrder(stored)) ? null : next;
    });
    setMovedKey(key);
  };

  return {
    sections,
    order: getOrder(sections),
    isNewOrder: order !== null,
    /** Where the last moved row is now, for screen readers. */
    movedPlace: movedKey && findPlace(sections, movedKey),
    move,
    clearOrder: () => {
      setOrder(null);
      setMovedKey(null);
    },
  };
}
