import { notFound } from "next/navigation";
import { CourseEditor } from "@/features/teach/components/editor/CourseEditor";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { getRequestLanguage } from "@/lib/requestLanguage";

interface CourseEditPageProps {
  params: Promise<{ id: string }>;
}

export default async function CourseEditPage({ params }: CourseEditPageProps) {
  const { id } = await params;
  const courseId = Number(id);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    notFound();
  }

  const language = await getRequestLanguage();
  // The other pages of admins are still in English.
  return (
    <LanguageProvider language={language}>
      <div lang={language} className="contents">
        <CourseEditor courseId={courseId} />
      </div>
    </LanguageProvider>
  );
}
