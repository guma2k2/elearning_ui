import { useState } from "react";
import {
  applyOrder,
  findPlace,
  getOrder,
  isSameOrder,
  moveInOrder,
  type ContentOrder,
} from "@/features/teach/contentOrder";
import { useDragSort } from "@/features/teach/hooks/useDragSort";
import type { Section } from "@/types/course";

interface Drag {
  key: string;
  /** The bar must not come or go during a drag, because that moves the rows. */
  hadNewOrder: boolean;
}

/** Keeps a new order in the page until it is saved. */
export function useContentOrder(stored: Section[]) {
  const [order, setOrder] = useState<ContentOrder | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [movedKey, setMovedKey] = useState<string | null>(null);
  const sections = applyOrder(stored, order);

  const move = (key: string, by: -1 | 1) =>
    setOrder((current) => {
      const next = moveInOrder(getOrder(applyOrder(stored, current)), key, by);
      return isSameOrder(next, getOrder(stored)) ? null : next;
    });

  const startDrag = useDragSort({
    onStart: (key) => {
      setMovedKey(null);
      setDrag({ key, hadNewOrder: order !== null });
    },
    onMove: move,
    onDrop: (key, hasMoved) => {
      setDrag(null);
      if (hasMoved) setMovedKey(key);
    },
    onCancel: () => {
      setDrag(null);
      setOrder(order);
    },
  });

  return {
    sections,
    order: getOrder(sections),
    isNewOrder: order !== null,
    isBarShown: drag ? drag.hadNewOrder : order !== null,
    heldKey: drag?.key ?? null,
    /** Where the last moved row is now, for screen readers. */
    movedPlace: movedKey && findPlace(sections, movedKey),
    startDrag,
    moveWithButton: (key: string, by: -1 | 1) => {
      move(key, by);
      setMovedKey(key);
    },
    clearOrder: () => {
      setOrder(null);
      setMovedKey(null);
    },
  };
}
