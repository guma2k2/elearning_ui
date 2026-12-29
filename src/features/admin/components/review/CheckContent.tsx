import { useEffect, useRef } from "react";
import { BookOpen } from "lucide-react";
import { CurriculumItemButton } from "@/components/courses/CurriculumItemButton";
import { EmptyPanel } from "@/components/EmptyPanel";
import { CheckItem } from "@/features/admin/components/review/CheckItem";
import {
  checkItemHref,
  checkPartHref,
  type CheckedItem,
} from "@/features/admin/courseCheck";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminCourse } from "@/types/course";
import { cn } from "@/utils/cn";

interface CheckContentProps {
  course: AdminCourse;
  items: readonly CheckedItem[];
  chosenItem: CheckedItem | undefined;
}

export function CheckContent({ course, items, chosenItem }: CheckContentProps) {
  const { admin, editor } = useMessages();
  const openItem = chosenItem ?? items.at(0);
  const closedKeyRef = useRef<string | null>(null);

  // On phones the list is hidden until the address has changed.
  useEffect(() => {
    if (!chosenItem && closedKeyRef.current) {
      document.getElementById(closedKeyRef.current)?.focus();
      closedKeyRef.current = null;
    }
  }, [chosenItem]);

  if (course.sections.length === 0) {
    return <EmptyPanel icon={BookOpen} title={admin.check.noSections} />;
  }

  const open = ({ item }: CheckedItem) =>
    window.history.pushState(null, "", checkItemHref(item));

  const close = (key: string) => {
    closedKeyRef.current = key;
    window.history.pushState(null, "", checkPartHref("content"));
  };

  return (
    <div className="-mx-4 -mt-6 sm:-mx-6 lg:-mx-8 lg:-mb-16 lg:grid lg:grid-cols-[336px_minmax(0,1fr)] xl:grid-cols-[400px_minmax(0,1fr)]">
      <div className={cn("lg:border-r", chosenItem && "max-lg:hidden")}>
        <div className="pb-8 lg:sticky lg:top-16 lg:max-h-[calc(100vh-4rem)] lg:overflow-y-auto lg:[scrollbar-width:thin]">
          {course.sections.map((section, sectionIndex) => (
            <section key={section.id} className="border-b">
              <h2 className="break-words px-4 py-3.5 font-semibold sm:px-6 lg:pl-8">
                {sectionIndex + 1}. {section.title}
              </h2>
              {section.curriculums.length === 0 ? (
                <p className="px-4 pb-3 text-muted-foreground sm:px-6 lg:pl-8">
                  {editor.noLessons}
                </p>
              ) : (
                <ul>
                  {items
                    .filter(({ item }) => section.curriculums.includes(item))
                    .map((checkedItem) => (
                      <li key={checkedItem.key}>
                        <CurriculumItemButton
                          item={checkedItem.item}
                          place={checkedItem.place}
                          isOpen={checkedItem === openItem}
                          id={checkedItem.key}
                          onClick={() => open(checkedItem)}
                          className="pl-4 sm:pl-6 lg:pl-8"
                        />
                      </li>
                    ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>

      {openItem && (
        <CheckItem
          key={openItem.key}
          items={items}
          openItem={openItem}
          isChosen={openItem === chosenItem}
          onOpen={open}
          onClose={() => close(openItem.key)}
        />
      )}
    </div>
  );
}
