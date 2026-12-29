"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, HelpCircle, Video } from "lucide-react";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Course } from "@/types/course";
import { formatTotalDuration } from "@/utils/format";

interface CourseCurriculumProps {
  course: Course;
}

export function CourseCurriculum({ course }: CourseCurriculumProps) {
  const { durationUnits } = useMessages().course;
  const [expandedSections, setExpandedSections] = useState<Set<number>>(
    () => new Set()
  );

  const toggleSection = (sectionId: number) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl font-bold">Course content</h2>
        <p className="text-sm text-muted-foreground">
          {course.sections.length} sections &bull;{" "}
          {course.totalLectureCourse} lectures &bull;{" "}
          {formatTotalDuration(course.totalDurationCourse, durationUnits)} total
          length
        </p>
      </div>

      <div className="divide-y overflow-hidden rounded-xl border">
        {course.sections.map((section) => {
          const isOpen = expandedSections.has(section.id);
          return (
            <div key={section.id} className="bg-card">
              <button
                type="button"
                onClick={() => toggleSection(section.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors hover:bg-muted/50"
              >
                <div className="flex items-center gap-2 font-semibold">
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                  <span className="text-sm sm:text-base">
                    {section.title}
                  </span>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {section.curriculums.length} items
                </span>
              </button>

              {isOpen && (
                <ul className="divide-y border-t bg-muted/20">
                  {section.curriculums.map((item) => (
                    <li
                      key={`${item.type}-${item.id ?? item.number}`}
                      className="flex items-center justify-between gap-4 px-6 py-2.5 text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        {item.type === "lecture" ? (
                          <Video className="h-4 w-4 shrink-0 text-muted-foreground" />
                        ) : (
                          <HelpCircle className="h-4 w-4 shrink-0 text-muted-foreground" />
                        )}
                        <span>{item.title}</span>
                      </div>
                      {item.type === "lecture" &&
                        item.formattedDuration && (
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {item.formattedDuration}
                          </span>
                        )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
