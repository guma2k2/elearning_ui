import { useEffect, useRef, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/Tabs";
import { useEnrolledCourseQuery } from "@/features/learning/api/learningApi";
import { CertificateBanner } from "@/features/learning/components/CertificateBanner";
import { LearningHeader } from "@/features/learning/components/LearningHeader";
import { LessonContent } from "@/features/learning/components/LessonContent";
import { LessonList } from "@/features/learning/components/LessonList";
import { LessonSidebar } from "@/features/learning/components/LessonSidebar";
import { LessonToolbar } from "@/features/learning/components/LessonToolbar";
import { NotesTab } from "@/features/learning/components/NotesTab";
import { QuestionsTab } from "@/features/learning/components/QuestionsTab";
import { useIsWideScreen } from "@/features/learning/hooks/useIsWideScreen";
import { getItemKey } from "@/utils/itemKey";
import { getNumberedSections } from "@/features/learning/numberedSections";
import type { LinkedQuestion } from "@/hooks/useLinkedQuestion";
import { useMessages } from "@/i18n/LanguageProvider";
import { useIsStudent } from "@/store/authStore";
import type {
  CourseLearnResponse,
  LearnItem,
  Note,
} from "@/types/learning";

interface LearningScreenProps {
  slug: string;
  data: CourseLearnResponse;
  linkedQuestion: LinkedQuestion | null;
}

function getFirstKey(
  { curriculumId, type }: CourseLearnResponse,
  linkedQuestion: LinkedQuestion | null
): string | null {
  if (linkedQuestion?.status === "found") {
    return getItemKey({
      id: linkedQuestion.question.lecture.id,
      type: "lecture",
    });
  }
  return curriculumId !== null && type !== null
    ? getItemKey({ id: curriculumId, type })
    : null;
}

export function LearningScreen({
  slug,
  data,
  linkedQuestion,
}: LearningScreenProps) {
  const { course } = data;
  const { learning } = useMessages();
  const isStudent = useIsStudent();
  const isWide = useIsWideScreen();
  const { data: enrolledCourse } = useEnrolledCourseQuery(slug, isStudent);

  const mainRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  // Set once, so loading the course again does not move the student.
  const [firstKey] = useState(() => getFirstKey(data, linkedQuestion));
  const [selectedKey, setSelectedKey] = useState(firstKey);

  const sections = getNumberedSections(course.sections);
  const lessons = sections.flatMap((section) =>
    section.lessons.map((lesson) => ({ ...lesson, section }))
  );
  const activeIndex = Math.max(
    0,
    lessons.findIndex(({ item }) => getItemKey(item) === selectedKey)
  );
  const activeLesson = lessons.at(activeIndex);
  const activeItem = activeLesson?.item;
  const activeKey = activeItem ? getItemKey(activeItem) : null;
  const currentLectureId =
    activeItem?.type === "lecture" ? activeItem.id : undefined;

  const [unfoldedIds, setUnfoldedIds] = useState(
    activeLesson ? [activeLesson.section.id] : []
  );
  const [search, setSearch] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedTab, setSelectedTab] = useState(
    linkedQuestion ? "qa" : "overview"
  );
  const [currentSecond, setCurrentSecond] = useState(0);
  const [startSecond, setStartSecond] = useState<number>();
  const activeTab =
    isWide && selectedTab === "lessons" ? "overview" : selectedTab;

  const hasLinkedQuestion = linkedQuestion !== null;
  useEffect(() => {
    if (hasLinkedQuestion) tabsRef.current?.scrollIntoView();
  }, [hasLinkedQuestion]);

  // The lesson scrolls on its own beside the list, and with the page without it.
  const scrollToTop = () => {
    mainRef.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  };

  const openLesson = (item: LearnItem, second?: number) => {
    const key = getItemKey(item);
    if (key === activeKey) return;
    const section = sections.find(({ lessons: sectionLessons }) =>
      sectionLessons.some((lesson) => getItemKey(lesson.item) === key)
    );
    if (section && !unfoldedIds.includes(section.id)) {
      setUnfoldedIds([...unfoldedIds, section.id]);
    }
    setSelectedKey(key);
    setCurrentSecond(0);
    setStartSecond(second);
    scrollToTop();
  };

  const handleToggleSection = (sectionId: number) =>
    setUnfoldedIds(
      unfoldedIds.includes(sectionId)
        ? unfoldedIds.filter((id) => id !== sectionId)
        : [...unfoldedIds, sectionId]
    );

  const handleOpenNote = ({ lectureId, second }: Note) => {
    if (lectureId !== currentLectureId) {
      const lesson = lessons.find(
        ({ item }) => item.type === "lecture" && item.id === lectureId
      );
      if (lesson) openLesson(lesson.item, second);
      return;
    }
    if (videoRef.current) {
      videoRef.current.currentTime = second;
      void videoRef.current.play().catch(() => undefined);
      scrollToTop();
    }
  };

  const previousItem = lessons[activeIndex - 1]?.item;
  const nextItem = lessons[activeIndex + 1]?.item;

  const listProps = {
    sections,
    activeKey,
    search,
    onSearchChange: setSearch,
    unfoldedIds,
    onToggleSection: handleToggleSection,
    onSelect: (item: LearnItem) => openLesson(item),
  };

  return (
    <div className="flex min-h-screen flex-col lg:h-dvh lg:min-h-0">
      <LearningHeader
        title={course.title}
        finishedText={
          isStudent
            ? learning.lessonsDone(
                lessons.filter(({ item }) => item.finished).length,
                lessons.length
              )
            : undefined
        }
        progressPercent={enrolledCourse?.percentFinished}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      <div className="flex min-h-0 flex-1">
        <main
          ref={mainRef}
          className="relative min-w-0 flex-1 lg:overflow-y-auto lg:overscroll-contain lg:[scrollbar-width:thin]"
        >
          {!isStudent && (
            <div className="mx-auto max-w-3xl p-4 sm:px-6">
              <Alert title={learning.previewTitle}>{learning.previewText}</Alert>
            </div>
          )}

          {enrolledCourse && <CertificateBanner item={enrolledCourse} />}

          {activeLesson ? (
            <>
              <LessonContent
                key={activeKey}
                slug={slug}
                sectionTitle={activeLesson.section.title}
                item={activeLesson.item}
                videoRef={videoRef}
                startSecond={startSecond}
                onSecondChange={setCurrentSecond}
                onPreviousLesson={
                  previousItem && (() => openLesson(previousItem))
                }
                onNextLesson={nextItem && (() => openLesson(nextItem))}
              />
              <LessonToolbar
                slug={slug}
                sectionTitle={activeLesson.section.title}
                lesson={activeLesson}
                previousItem={previousItem}
                nextItem={nextItem}
                onSelect={openLesson}
              />
            </>
          ) : (
            <p className="border-b px-4 py-20 text-center text-muted-foreground">
              {learning.noLessons}
            </p>
          )}

          <div ref={tabsRef}>
            <Tabs
              value={activeTab}
              onValueChange={setSelectedTab}
              className="mx-auto max-w-3xl px-4 pb-12 pt-6 sm:px-6"
            >
              <TabsList aria-label={learning.details}>
                {!isWide && (
                  <TabsTrigger value="lessons">{learning.lessons}</TabsTrigger>
                )}
                <TabsTrigger value="overview">{learning.overview}</TabsTrigger>
                {isStudent && (
                  <TabsTrigger value="notes">{learning.notes}</TabsTrigger>
                )}
                <TabsTrigger value="qa">{learning.questions}</TabsTrigger>
              </TabsList>

              <TabsContent value="lessons" className="-mx-4 pt-0 sm:-mx-6">
                <LessonList {...listProps} />
              </TabsContent>

              <TabsContent value="overview" className="space-y-3 break-words">
                <h2 className="text-lg font-semibold">{learning.about}</h2>
                {course.headline && (
                  <p className="font-medium">{course.headline}</p>
                )}
                {course.description && (
                  <p className="whitespace-pre-line leading-relaxed">
                    {course.description}
                  </p>
                )}
              </TabsContent>

              <TabsContent value="notes">
                <NotesTab
                  courseId={course.id}
                  sectionId={activeLesson?.section.id}
                  lectureId={currentLectureId}
                  hasVideo={
                    activeItem?.type === "lecture" && Boolean(activeItem.videoId)
                  }
                  currentSecond={currentSecond}
                  onOpen={handleOpenNote}
                />
              </TabsContent>

              <TabsContent value="qa">
                <QuestionsTab
                  courseId={course.id}
                  sectionId={activeLesson?.section.id}
                  lectureId={currentLectureId}
                  linkedQuestion={selectedKey === firstKey ? linkedQuestion : null}
                />
              </TabsContent>
            </Tabs>
          </div>
        </main>

        {isWide && isSidebarOpen && <LessonSidebar {...listProps} />}
      </div>
    </div>
  );
}
