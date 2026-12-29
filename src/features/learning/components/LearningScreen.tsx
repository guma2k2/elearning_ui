import { useRef, useState } from "react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/Tabs";
import { useCourseProgressQuery } from "@/features/learning/api/learningApi";
import { LearningHeader } from "@/features/learning/components/LearningHeader";
import { LecturePlayer } from "@/features/learning/components/LecturePlayer";
import { LessonSidebar } from "@/features/learning/components/LessonSidebar";
import { LessonToolbar } from "@/features/learning/components/LessonToolbar";
import { NotesTab } from "@/features/learning/components/NotesTab";
import { QuestionsTab } from "@/features/learning/components/QuestionsTab";
import { QuizPlayer } from "@/features/learning/components/QuizPlayer";
import { QuizPreview } from "@/features/learning/components/QuizPreview";
import { getItemKey } from "@/features/learning/itemKey";
import { useIsStudent } from "@/store/authStore";
import type { CourseLearnResponse, LearnItem } from "@/types/learning";

interface LearningScreenProps {
  slug: string;
  data: CourseLearnResponse;
}

export function LearningScreen({ slug, data }: LearningScreenProps) {
  const { course } = data;
  const isStudent = useIsStudent();
  const { data: progressPercent } = useCourseProgressQuery(slug, isStudent);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  // Set once, so loading the course again does not move the student.
  const [selectedKey, setSelectedKey] = useState(() =>
    data.curriculumId !== null && data.type !== null
      ? getItemKey({ id: data.curriculumId, type: data.type })
      : null
  );
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [currentSecond, setCurrentSecond] = useState(0);

  const lessons = course.sections.flatMap((section) =>
    section.curriculums.map((item) => ({ section, item }))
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

  const handleSelect = (item: LearnItem) => {
    const key = getItemKey(item);
    if (key === activeKey) return;
    setSelectedKey(key);
    setCurrentSecond(0);
  };

  const handleSeek = (second: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = second;
      void videoRef.current.play().catch(() => undefined);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <LearningHeader
        title={course.title}
        progressPercent={progressPercent}
        isSidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
      />

      <div className="flex flex-1 flex-col lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="bg-black p-0 sm:p-4">
            {!activeItem ? (
              <div className="flex aspect-video items-center justify-center text-sm text-inverse-muted">
                No lessons available in this course yet.
              </div>
            ) : activeItem.type === "quiz" ? (
              <div className="bg-background p-4 sm:rounded-xl sm:p-6">
                {isStudent ? (
                  <QuizPlayer key={activeKey} slug={slug} quiz={activeItem} />
                ) : (
                  <QuizPreview key={activeKey} quiz={activeItem} />
                )}
              </div>
            ) : activeItem.videoId ? (
              <div className="mx-auto aspect-video w-full max-w-5xl overflow-hidden bg-black">
                <LecturePlayer
                  key={activeKey}
                  slug={slug}
                  lecture={activeItem}
                  videoRef={videoRef}
                  onSecondChange={setCurrentSecond}
                />
              </div>
            ) : (
              <div className="bg-background p-4 sm:rounded-xl sm:p-6">
                <p className="mx-auto max-w-3xl whitespace-pre-line text-sm leading-relaxed">
                  {activeItem.lectureDetails ||
                    "This lecture has no video or text yet."}
                </p>
              </div>
            )}
          </div>

          {activeLesson && (
            <LessonToolbar
              key={activeKey}
              slug={slug}
              sectionTitle={activeLesson.section.title}
              item={activeLesson.item}
              previousItem={lessons[activeIndex - 1]?.item}
              nextItem={lessons[activeIndex + 1]?.item}
              onSelect={handleSelect}
            />
          )}

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6"
          >
            <TabsList aria-label="About this course">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              {isStudent && <TabsTrigger value="notes">Notes</TabsTrigger>}
              <TabsTrigger value="qa">Q&amp;A</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <h3 className="text-lg font-semibold">About this course</h3>
              {course.headline && (
                <p className="text-sm font-medium">{course.headline}</p>
              )}
              {course.description && (
                <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {course.description}
                </p>
              )}
            </TabsContent>

            <TabsContent value="notes">
              <NotesTab
                courseId={course.id}
                sectionId={activeLesson?.section.id}
                lectureId={currentLectureId}
                currentSecond={currentSecond}
                onSeek={handleSeek}
              />
            </TabsContent>

            <TabsContent value="qa">
              <QuestionsTab
                courseId={course.id}
                sectionId={activeLesson?.section.id}
                lectureId={currentLectureId}
              />
            </TabsContent>
          </Tabs>
        </div>

        {sidebarOpen && (
          <LessonSidebar
            sections={course.sections}
            activeKey={activeKey}
            onSelect={handleSelect}
          />
        )}
      </div>
    </div>
  );
}
