"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  CircleHelp,
  FileText,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Course, CurriculumItem, Section } from "@/types/course";
import { formatTotalDuration } from "@/utils/format";

function getSectionSeconds(section: Section): number {
  return section.curriculums.reduce(
    (total, item) =>
      total + (item.type === "lecture" ? (item.duration ?? 0) : 0),
    0
  );
}

function CurriculumRow({ item }: { item: CurriculumItem }) {
  const { coursePage } = useMessages();
  // The public outline has no video id. A lesson without a length is a text.
  const hasVideo = item.type === "lecture" && Boolean(item.duration);
  const Icon =
    item.type === "quiz" ? CircleHelp : hasVideo ? Video : FileText;

  return (
    <li className="flex items-center gap-3 py-2 pl-11 pr-4">
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1 break-words">{item.title}</span>
      <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
        {item.type === "quiz"
          ? coursePage.quiz
          : hasVideo
            ? item.formattedDuration
            : coursePage.text}
      </span>
    </li>
  );
}

interface CourseCurriculumProps {
  course: Course;
}

export function CourseCurriculum({ course }: CourseCurriculumProps) {
  const { sections, totalDurationCourse, totalLectureCourse } = course;
  const { course: courseTexts, coursePage } = useMessages();
  const [openIds, setOpenIds] = useState([sections[0].id]);
  const areAllOpen = openIds.length === sections.length;

  const toggleSection = (id: number) =>
    setOpenIds(
      openIds.includes(id)
        ? openIds.filter((openId) => openId !== id)
        : [...openIds, id]
    );

  const summary = [
    coursePage.sections(sections.length),
    courseTexts.lessons(totalLectureCourse),
    totalDurationCourse &&
      coursePage.videoLength(
        formatTotalDuration(totalDurationCourse, courseTexts.durationUnits)
      ),
  ];

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">{coursePage.content}</h2>
          <p className="text-muted-foreground">
            {summary.filter(Boolean).join(", ")}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0"
          onClick={() =>
            setOpenIds(areAllOpen ? [] : sections.map(({ id }) => id))
          }
        >
          {areAllOpen ? coursePage.closeAll : coursePage.openAll}
        </Button>
      </div>

      <div className="divide-y overflow-hidden rounded-xl border">
        {sections.map((section) => {
          const isOpen = openIds.includes(section.id);
          const Chevron = isOpen ? ChevronUp : ChevronDown;
          const seconds = getSectionSeconds(section);
          return (
            <div key={section.id}>
              <h3>
                <button
                  type="button"
                  onClick={() => toggleSection(section.id)}
                  aria-expanded={isOpen}
                  className="flex min-h-[52px] w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  <Chevron className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 flex-1 break-words font-semibold">
                    {section.title}
                  </span>
                  <span className="shrink-0 text-right text-xs text-muted-foreground max-sm:max-w-[40%]">
                    {courseTexts.lessons(section.curriculums.length)}
                    {seconds > 0 &&
                      `, ${formatTotalDuration(seconds, courseTexts.durationUnits)}`}
                  </span>
                </button>
              </h3>
              {isOpen && section.curriculums.length > 0 && (
                <ul className="pb-3">
                  {section.curriculums.map((item) => (
                    <CurriculumRow key={`${item.type}-${item.id}`} item={item} />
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
