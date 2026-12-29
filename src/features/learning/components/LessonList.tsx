import { useRef } from "react";
import {
  ChevronDown,
  ChevronUp,
  Circle,
  CircleCheck,
  Search,
  X,
} from "lucide-react";
import { getItemKey } from "@/features/learning/itemKey";
import { toSearchText } from "@/features/learning/lessonSearch";
import type {
  NumberedLesson,
  NumberedSection,
} from "@/features/learning/numberedSections";
import { useMessages } from "@/i18n/LanguageProvider";
import { useIsStudent } from "@/store/authStore";
import type { LearnItem } from "@/types/learning";
import { cn } from "@/utils/cn";

export interface LessonListProps {
  sections: NumberedSection[];
  activeKey: string | null;
  search: string;
  onSearchChange: (search: string) => void;
  unfoldedIds: number[];
  onToggleSection: (sectionId: number) => void;
  onSelect: (item: LearnItem) => void;
}

const SECTION_TITLE_STYLES =
  "flex min-h-[52px] w-full items-center gap-3 px-4 py-3.5 text-left font-semibold";

/**
 * The search and the section titles stay below the page header, or at the top of the sidebar.
 * They overlap by a pixel, or lessons show through between them on scaled screens.
 */
export function LessonList({
  sections,
  activeKey,
  search,
  onSearchChange,
  unfoldedIds,
  onToggleSection,
  onSelect,
}: LessonListProps) {
  const { learning } = useMessages();
  const isStudent = useIsStudent();
  const inputRef = useRef<HTMLInputElement>(null);

  const searchText = toSearchText(search);
  const isSearching = searchText !== "";
  const shownSections = sections
    .map((section) => ({
      ...section,
      lessons: section.lessons.filter(({ item }) =>
        toSearchText(item.title).includes(searchText)
      ),
    }))
    .filter(({ lessons }) => !isSearching || lessons.length > 0);
  const resultCount = shownSections.reduce(
    (count, { lessons }) => count + lessons.length,
    0
  );

  const handleClear = () => {
    onSearchChange("");
    inputRef.current?.focus();
  };

  return (
    <>
      <div className="sticky top-[55px] z-20 bg-background p-4 lg:-top-px">
        <div className="flex h-12 items-center gap-3 rounded-lg bg-muted pl-4 pr-1.5 focus-within:ring-2 focus-within:ring-ring">
          <Search className="h-5 w-5 shrink-0" aria-hidden />
          <input
            ref={inputRef}
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={learning.searchLessons}
            aria-label={learning.searchLessons}
            autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          />
          {search && (
            <button
              type="button"
              onClick={handleClear}
              aria-label={learning.clearSearch}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <p role="status" className="sr-only">
          {isSearching && learning.lessonsFound(resultCount)}
        </p>
      </div>

      {isSearching && resultCount === 0 && (
        <p className="break-words px-4 pb-6 pt-2 text-sm text-muted-foreground">
          {learning.noLessonFound(search.trim())}
        </p>
      )}

      {shownSections.map(({ id, title, lessons }) => {
        const isUnfolded = isSearching || unfoldedIds.includes(id);
        const Chevron = isUnfolded ? ChevronUp : ChevronDown;
        return (
          <section key={id} className="border-t text-sm">
            <h3
              className={cn(
                "sticky top-[134px] z-10 bg-background lg:top-[78px]",
                isUnfolded && "border-b"
              )}
            >
              {isSearching ? (
                <span className={SECTION_TITLE_STYLES}>
                  <span className="min-w-0 break-words">{title}</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onToggleSection(id)}
                  aria-expanded={isUnfolded}
                  className={cn(
                    SECTION_TITLE_STYLES,
                    "hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  )}
                >
                  <span className="min-w-0 flex-1 break-words">{title}</span>
                  {isStudent && (
                    <span className="shrink-0 text-xs font-normal tabular-nums text-muted-foreground">
                      {lessons.filter(({ item }) => item.finished).length}/
                      {lessons.length}
                    </span>
                  )}
                  <Chevron className="h-4 w-4 shrink-0" />
                </button>
              )}
            </h3>
            {isUnfolded && lessons.length > 0 && (
              <ul className="pb-2">
                {lessons.map(({ item, number }) => (
                  <LessonRow
                    key={getItemKey(item)}
                    item={item}
                    number={number}
                    isActive={getItemKey(item) === activeKey}
                    onSelect={onSelect}
                  />
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </>
  );
}

interface LessonRowProps extends NumberedLesson {
  isActive: boolean;
  onSelect: (item: LearnItem) => void;
}

function LessonRow({ item, number, isActive, onSelect }: LessonRowProps) {
  const { coursePage, learning } = useMessages();
  const isStudent = useIsStudent();

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(item)}
        aria-current={isActive}
        className={cn(
          "flex min-h-11 w-full items-start gap-3 px-4 py-2.5 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
          isActive &&
            "bg-accent font-semibold ring-1 ring-inset ring-primary"
        )}
      >
        {isStudent &&
          (item.finished ? (
            <CircleCheck
              role="img"
              aria-label={learning.done}
              className="mt-px h-[18px] w-[18px] shrink-0 text-success"
            />
          ) : (
            <Circle
              className="mt-px h-[18px] w-[18px] shrink-0 text-input"
              aria-hidden
            />
          ))}
        <span className="min-w-0 flex-1 break-words">
          {number} {item.title}
        </span>
        <span className="shrink-0 pt-0.5 text-xs font-normal tabular-nums text-muted-foreground">
          {item.type === "quiz"
            ? coursePage.quiz
            : item.videoId
              ? item.formattedDuration
              : coursePage.text}
        </span>
      </button>
    </li>
  );
}
