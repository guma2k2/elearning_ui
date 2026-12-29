"use client";

import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { CourseCurriculum } from "@/features/catalog/components/CourseCurriculum";
import { CourseReviews } from "@/features/catalog/components/CourseReviews";
import { PersonAvatar } from "@/features/catalog/components/PersonAvatar";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Course } from "@/types/course";

interface TextSectionProps {
  title: string;
  id?: string;
  children: ReactNode;
}

function TextSection({ title, id, children }: TextSectionProps) {
  return (
    <section id={id} className="scroll-mt-20 space-y-3">
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

interface CourseDetailsProps {
  course: Course;
}

/** Everything below the header. Parts without content are left out. */
export function CourseDetails({ course }: CourseDetailsProps) {
  const { coursePage } = useMessages();
  const { objectives, requirements, targetAudiences, user } = course;

  return (
    <div className="flex min-w-0 flex-col gap-12 break-words text-sm">
      {objectives && objectives.length > 0 && (
        <TextSection title={coursePage.objectives}>
          <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {objectives.map((objective, index) => (
              <li key={index} className="flex gap-2.5">
                <Check className="h-[18px] w-[18px] shrink-0 text-primary" />
                <span className="min-w-0">{objective}</span>
              </li>
            ))}
          </ul>
        </TextSection>
      )}

      {course.sections.length > 0 && <CourseCurriculum course={course} />}

      {requirements && requirements.length > 0 && (
        <TextSection title={coursePage.requirements}>
          <BulletList items={requirements} />
        </TextSection>
      )}

      {course.description && (
        <TextSection title={coursePage.description}>
          <p className="max-w-[680px] whitespace-pre-line text-base leading-[26px]">
            {course.description}
          </p>
        </TextSection>
      )}

      {targetAudiences && targetAudiences.length > 0 && (
        <TextSection title={coursePage.audience}>
          <BulletList items={targetAudiences} />
        </TextSection>
      )}

      {user && (
        <TextSection id="instructor" title={coursePage.instructor}>
          <div className="flex items-center gap-5">
            <PersonAvatar
              name={user.fullName}
              photo={user.photo}
              className="h-20 w-20 bg-inverse text-2xl text-inverse-foreground"
            />
            <p className="min-w-0 text-lg font-semibold">{user.fullName}</p>
          </div>
        </TextSection>
      )}

      {course.ratingCount > 0 && <CourseReviews course={course} />}
    </div>
  );
}
