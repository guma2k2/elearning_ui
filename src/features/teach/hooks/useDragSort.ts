import { useEffect, useRef, type PointerEvent } from "react";

const START_DISTANCE = 6;
const SCROLL_EDGE = 48;
const SCROLL_STEP = 8;
/** The height of the top bar, which covers the page. */
const TOP_BAR = 64;

interface DragSortOptions {
  onStart: (key: string) => void;
  /** Moves the row one place up (-1) or down (1). */
  onMove: (key: string, by: -1 | 1) => void;
  onDrop: (key: string, hasMoved: boolean) => void;
  onCancel: () => void;
}

function scrollAtEdge(list: HTMLElement, y: number) {
  const isListScrolling =
    list.scrollHeight > list.clientHeight + 1 &&
    getComputedStyle(list).overflowY === "auto";
  const { top, bottom } = isListScrolling
    ? list.getBoundingClientRect()
    : { top: TOP_BAR, bottom: window.innerHeight };
  const scroller = isListScrolling ? list : document.documentElement;
  if (y < Math.max(top, TOP_BAR) + SCROLL_EDGE) {
    scroller.scrollTop -= SCROLL_STEP;
  } else if (y > Math.min(bottom, window.innerHeight) - SCROLL_EDGE) {
    scroller.scrollTop += SCROLL_STEP;
  }
}

/** A row changes places once the pointer would be on it in its new place. */
function findStep(row: HTMLElement, y: number): -1 | 0 | 1 {
  const rows = [...row.parentElement!.children].filter((element) =>
    element.hasAttribute("data-drag-key")
  );
  const index = rows.indexOf(row);
  const { height } = row.getBoundingClientRect();
  const next = rows[index + 1]?.getBoundingClientRect();
  const previous = rows[index - 1]?.getBoundingClientRect();
  if (next && y > next.bottom - height) return 1;
  if (previous && y < previous.top + height) return -1;
  return 0;
}

/**
 * Sorts the rows with `data-drag-key` among their siblings. A mouse can drag
 * `data-drag-area` and `data-drag-handle`. A finger drags only the handle, so
 * a swipe on the list still scrolls.
 */
export function useDragSort({
  onStart,
  onMove,
  onDrop,
  onCancel,
}: DragSortOptions) {
  const stopRef = useRef<(() => void) | null>(null);
  useEffect(() => () => stopRef.current?.(), []);

  return (event: PointerEvent<HTMLElement>) => {
    const target = event.target as Element;
    const row = target.closest<HTMLElement>("[data-drag-key]");
    const canDrag =
      target.closest("[data-drag-handle]") ||
      (event.pointerType === "mouse" && target.closest("[data-drag-area]"));
    if (!row || !canDrag || event.button !== 0 || !event.isPrimary) return;

    const list = event.currentTarget;
    const { pointerId, clientY: startY } = event;
    const key = row.dataset.dragKey!;
    let y = startY;
    let distance = 0;
    let frame = 0;

    const step = () => {
      const by = findStep(row, y);
      if (by !== 0) {
        distance += by;
        onMove(key, by);
      }
      scrollAtEdge(list, y);
      frame = requestAnimationFrame(step);
    };

    const handleMove = (moveEvent: globalThis.PointerEvent) => {
      if (moveEvent.pointerId !== pointerId) return;
      y = moveEvent.clientY;
      if (frame !== 0 || Math.abs(y - startY) < START_DISTANCE) return;
      // The list stays in the page while its rows change places.
      list.setPointerCapture(pointerId);
      onStart(key);
      frame = requestAnimationFrame(step);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      controller.abort();
      stopRef.current = null;
      if (frame === 0) return;
      // The click after a drag must not open the row.
      const ignoreClick = (clickEvent: MouseEvent) =>
        clickEvent.stopPropagation();
      window.addEventListener("click", ignoreClick, true);
      setTimeout(() => window.removeEventListener("click", ignoreClick, true));
    };

    const handleUp = () => {
      stop();
      if (frame !== 0) onDrop(key, distance !== 0);
    };

    const cancel = () => {
      stop();
      if (frame !== 0) onCancel();
    };

    const controller = new AbortController();
    const options = { signal: controller.signal, capture: true };
    window.addEventListener("pointermove", handleMove, options);
    window.addEventListener("pointerup", handleUp, options);
    window.addEventListener("pointercancel", cancel, options);
    window.addEventListener(
      "keydown",
      (keyEvent) => {
        if (keyEvent.key !== "Escape") return;
        keyEvent.preventDefault();
        cancel();
      },
      options
    );
    stopRef.current = stop;
  };
}
