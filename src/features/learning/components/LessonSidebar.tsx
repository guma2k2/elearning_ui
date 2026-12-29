import { useEffect, useRef } from "react";
import {
  LessonList,
  type LessonListProps,
} from "@/features/learning/components/LessonList";
import { useMessages } from "@/i18n/LanguageProvider";

/** The lessons beside the lesson, scrolling on their own. */
export function LessonSidebar(props: LessonListProps) {
  const { activeKey, search } = props;
  const { coursePage } = useMessages();
  const scrollerRef = useRef<HTMLElement>(null);
  const isSearching = search !== "";

  // Returns nothing: newer browsers return a promise, which is no effect cleanup.
  const showActiveLesson = () => {
    scrollerRef.current
      ?.querySelector('[aria-current="true"]')
      ?.scrollIntoView({ block: "nearest" });
  };

  useEffect(showActiveLesson, [activeKey]);

  useEffect(() => {
    if (isSearching) {
      scrollerRef.current?.scrollTo({ top: 0 });
    } else {
      showActiveLesson();
    }
  }, [isSearching]);

  return (
    <aside
      ref={scrollerRef}
      aria-label={coursePage.content}
      // Leaves room for the search and a section title, and shows the lesson before.
      className="relative w-[368px] shrink-0 scroll-pb-14 scroll-pt-44 overflow-y-auto overscroll-contain border-l [scrollbar-width:thin]"
    >
      <LessonList {...props} />
    </aside>
  );
}
