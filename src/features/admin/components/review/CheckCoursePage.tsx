import type { ReactNode } from "react";
import { CourseImage } from "@/components/CourseImage";
import { useParentCategoriesQuery } from "@/hooks/useParentCategoriesQuery";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminCourse } from "@/types/course";
import { getCategoryName } from "@/utils/categoryOptions";
import { formatCurrency } from "@/utils/format";

const GOAL_LISTS = ["objectives", "requirements", "targetAudiences"] as const;

/** What students read before they buy the course. */
export function CheckCoursePage({ course }: { course: AdminCourse }) {
  const messages = useMessages();
  const { admin, common, editor, search, teach } = messages;
  const { data: categories = [] } = useParentCategoriesQuery();

  const notFilledIn = (
    <span className="text-muted-foreground">{admin.check.notFilledIn}</span>
  );
  const facts = [
    { name: admin.check.instructor, value: course.createdBy },
    { name: teach.category, value: getCategoryName(course, categories) },
    {
      name: search.level,
      value: course.level && messages.course.levels[course.level],
    },
    {
      name: teach.price,
      value: course.free ? common.free : formatCurrency(course.price),
    },
  ];

  return (
    <div className="max-w-[720px] space-y-7 pt-3">
      <div className="grid gap-5 sm:grid-cols-[320px_minmax(0,1fr)]">
        <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
          {course.image ? (
            <CourseImage course={course} sizes="(min-width: 640px) 320px, 100vw" />
          ) : (
            <p className="grid h-full place-items-center p-4 text-center text-muted-foreground">
              {teach.noCover}
            </p>
          )}
        </div>
        <dl className="grid content-start gap-2.5">
          {facts.map(({ name, value }) => (
            <div key={name}>
              <dt className="text-xs text-muted-foreground">{name}</dt>
              <dd className="break-words">{value || notFilledIn}</dd>
            </div>
          ))}
        </dl>
      </div>
      <TextBlock title={admin.check.headline}>
        {course.headline || notFilledIn}
      </TextBlock>
      <TextBlock title={editor.description}>
        {course.description || notFilledIn}
      </TextBlock>
      {GOAL_LISTS.map((name) => (
        <TextBlock key={name} title={editor.goals[name].title}>
          {course[name]?.length ? (
            <ul className="list-disc space-y-1 pl-5">
              {course[name].map((line, index) => (
                <li key={index} className="break-words">
                  {line}
                </li>
              ))}
            </ul>
          ) : (
            notFilledIn
          )}
        </TextBlock>
      ))}
    </div>
  );
}

function TextBlock({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="pb-1.5 text-base font-semibold">{title}</h2>
      <div className="whitespace-pre-line break-words">{children}</div>
    </section>
  );
}
