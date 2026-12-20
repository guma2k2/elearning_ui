"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  HelpCircle,
  PanelRightClose,
  PanelRightOpen,
  Users,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  useCourseLearnQuery,
  useSaveLectureProgressMutation,
  useSaveQuizProgressMutation,
} from "@/features/learning/api/learningApi";
import { NotesTab } from "@/features/learning/components/NotesTab";
import { QuestionsTab } from "@/features/learning/components/QuestionsTab";
import { QuizPlayer } from "@/features/learning/components/QuizPlayer";
import type { CurriculumItem, Section } from "@/types/course";
import { ROUTES, classroomCourseRoute } from "@/utils/constants";
import { cn } from "@/utils/cn";

interface FlatLesson {
  section: Section;
  item: CurriculumItem;
  key: string;
}

interface CourseLearningViewProps {
  slug: string;
}

export function CourseLearningView({ slug }: CourseLearningViewProps) {
  const courseQuery = useCourseLearnQuery(slug);
  const saveLectureMutation = useSaveLectureProgressMutation(slug);
  const saveQuizMutation = useSaveQuizProgressMutation(slug);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "notes" | "qa">(
    "overview"
  );
  const [currentSecond, setCurrentSecond] = useState(0);

  if (courseQuery.isLoading) {
    return (
      <div className="flex min-h-screen flex-col" aria-busy="true">
        <div className="flex h-14 items-center justify-between border-b bg-slate-900 px-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-8 rounded-md bg-slate-700" />
            <Skeleton className="h-5 w-64 bg-slate-700" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="hidden h-2 w-24 rounded-full bg-slate-700 sm:block" />
            <Skeleton className="h-8 w-8 rounded-md bg-slate-700" />
          </div>
        </div>
        <div className="flex flex-1 flex-col lg:flex-row">
          <div className="flex-1 space-y-4">
            <div className="bg-black p-4">
              <Skeleton className="mx-auto aspect-video w-full max-w-5xl rounded-lg bg-slate-800" />
            </div>
            <div className="flex items-center justify-between border-b px-6 py-4">
              <div className="space-y-2">
                <Skeleton className="h-3 w-32" />
                <Skeleton className="h-5 w-64" />
              </div>
              <Skeleton className="h-9 w-32 rounded-md" />
            </div>
            <div className="space-y-3 p-6">
              <div className="flex gap-2">
                <Skeleton className="h-8 w-24 rounded-md" />
                <Skeleton className="h-8 w-20 rounded-md" />
                <Skeleton className="h-8 w-20 rounded-md" />
              </div>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
          <aside className="hidden w-80 shrink-0 border-l bg-card lg:block xl:w-96">
            <div className="border-b px-4 py-3">
              <Skeleton className="h-5 w-32" />
            </div>
            <div className="divide-y">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div key={idx} className="space-y-2 px-4 py-3.5">
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-3 w-20" />
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  if (courseQuery.isError || !courseQuery.data) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-2xl font-semibold">Unable to load course</h1>
        <Button asChild>
          <Link href={ROUTES.MY_LEARNING}>Back to My Learning</Link>
        </Button>
      </div>
    );
  }

  const course = courseQuery.data;
  const flatLessons: FlatLesson[] = course.sections.flatMap((section) =>
    section.curriculums.map((item) => ({
      section,
      item,
      key: `${item.type}-${item.id ?? item.number}-${section.id}`,
    }))
  );

  const activeIndex = selectedKey
    ? Math.max(
        0,
        flatLessons.findIndex((entry) => entry.key === selectedKey)
      )
    : 0;
  const activeLesson = flatLessons[activeIndex];
  const finishedCount = flatLessons.filter(
    (entry) => entry.item.finished
  ).length;
  const progressPercent =
    flatLessons.length > 0
      ? Math.round((finishedCount / flatLessons.length) * 100)
      : 0;

  const currentLectureId =
    activeLesson?.item.type === "lecture" ? activeLesson.item.id : undefined;

  const handleToggleComplete = () => {
    if (!activeLesson?.item.id) return;
    if (activeLesson.item.type === "lecture") {
      saveLectureMutation.mutate({
        lectureId: activeLesson.item.id,
        watchingSecond: Math.floor(
          videoRef.current?.currentTime ?? currentSecond
        ),
        finished: !activeLesson.item.finished,
      });
    } else {
      saveQuizMutation.mutate({
        quizId: activeLesson.item.id,
        finished: true,
      });
    }
  };

  const handleSeek = (second: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = second;
      void videoRef.current.play().catch(() => undefined);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b bg-slate-900 px-4 text-slate-50">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="text-slate-100 hover:bg-slate-800 hover:text-white"
            asChild
          >
            <Link href={ROUTES.MY_LEARNING} aria-label="Back to My Learning">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <h1 className="truncate text-sm font-semibold sm:text-base">
            {course.title}
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden items-center gap-2 sm:flex">
            <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-700">
              <div
                className="h-full rounded-full bg-indigo-400 transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-xs text-slate-300">
              {progressPercent}% ({finishedCount}/{flatLessons.length})
            </span>
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="hidden text-slate-100 hover:bg-slate-800 hover:text-white md:inline-flex"
            asChild
          >
            <Link href={classroomCourseRoute(course.id)}>
              <Users className="h-4 w-4" />
              Classrooms
            </Link>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-slate-100 hover:bg-slate-800 hover:text-white"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label="Toggle curriculum sidebar"
          >
            {sidebarOpen ? (
              <PanelRightClose className="h-4 w-4" />
            ) : (
              <PanelRightOpen className="h-4 w-4" />
            )}
          </Button>
        </div>
      </header>

      <div className="flex flex-1 flex-col lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="bg-black p-0 sm:p-4">
            {!activeLesson ? (
              <div className="flex aspect-video items-center justify-center text-sm text-slate-300">
                No lessons available in this course yet.
              </div>
            ) : activeLesson.item.type === "lecture" ? (
              <div className="mx-auto aspect-video w-full max-w-5xl overflow-hidden bg-black">
                {activeLesson.item.videoId ? (
                  <video
                    key={activeLesson.key}
                    ref={videoRef}
                    src={activeLesson.item.videoId}
                    controls
                    className="h-full w-full"
                    onTimeUpdate={(event) =>
                      setCurrentSecond(event.currentTarget.currentTime)
                    }
                    onEnded={() => {
                      if (activeLesson.item.id) {
                        saveLectureMutation.mutate({
                          lectureId: activeLesson.item.id,
                          watchingSecond: Math.floor(
                            videoRef.current?.currentTime ?? 0
                          ),
                          finished: true,
                        });
                      }
                    }}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-6 text-center text-sm text-slate-300">
                    Video not uploaded for this lecture yet.
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-background p-4 sm:rounded-xl sm:p-6">
                <QuizPlayer
                  key={activeLesson.key}
                  quiz={activeLesson.item}
                  isSaving={saveQuizMutation.isPending}
                  onComplete={() => {
                    if (activeLesson.item.id) {
                      saveQuizMutation.mutate({
                        quizId: activeLesson.item.id,
                        finished: true,
                      });
                    }
                  }}
                />
              </div>
            )}
          </div>

          {activeLesson && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-card px-4 py-3 sm:px-6">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">
                  {activeLesson.section.title}
                </p>
                <h2 className="truncate text-base font-semibold">
                  {activeLesson.item.title}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={activeLesson.item.finished ? "secondary" : "default"}
                  onClick={handleToggleComplete}
                  disabled={
                    saveLectureMutation.isPending || saveQuizMutation.isPending
                  }
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {activeLesson.item.finished ? "Completed" : "Mark complete"}
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  disabled={activeIndex <= 0}
                  onClick={() =>
                    setSelectedKey(flatLessons[activeIndex - 1].key)
                  }
                  aria-label="Previous lesson"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  disabled={activeIndex >= flatLessons.length - 1}
                  onClick={() =>
                    setSelectedKey(flatLessons[activeIndex + 1].key)
                  }
                  aria-label="Next lesson"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          <div className="mx-auto w-full max-w-5xl flex-1 space-y-6 p-4 sm:p-6">
            <div className="flex gap-2 border-b pb-3">
              <Button
                type="button"
                size="sm"
                variant={activeTab === "overview" ? "default" : "ghost"}
                onClick={() => setActiveTab("overview")}
              >
                Overview
              </Button>
              <Button
                type="button"
                size="sm"
                variant={activeTab === "notes" ? "default" : "ghost"}
                onClick={() => setActiveTab("notes")}
              >
                Notes
              </Button>
              <Button
                type="button"
                size="sm"
                variant={activeTab === "qa" ? "default" : "ghost"}
                onClick={() => setActiveTab("qa")}
              >
                Q&amp;A
              </Button>
            </div>

            {activeTab === "overview" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">About this course</h3>
                {course.headline && (
                  <p className="text-sm font-medium">{course.headline}</p>
                )}
                {course.description && (
                  <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                    {course.description}
                  </p>
                )}
              </div>
            )}

            {activeTab === "notes" && (
              <NotesTab
                courseId={course.id}
                sectionId={activeLesson?.section.id}
                lectureId={currentLectureId}
                currentSecond={currentSecond}
                onSeek={handleSeek}
              />
            )}

            {activeTab === "qa" && (
              <QuestionsTab
                courseId={course.id}
                sectionId={activeLesson?.section.id}
                lectureId={currentLectureId}
              />
            )}
          </div>
        </div>

        {sidebarOpen && (
          <aside className="w-full shrink-0 border-t bg-card lg:w-80 lg:border-l lg:border-t-0 xl:w-96">
            <div className="border-b px-4 py-3 font-semibold">
              Course content
            </div>
            <div className="max-h-[calc(100vh-7.5rem)] divide-y overflow-y-auto">
              {course.sections.map((section) => (
                <div key={section.id}>
                  <div className="bg-muted/40 px-4 py-2.5 text-sm font-semibold">
                    {section.title}
                  </div>
                  <ul className="divide-y">
                    {section.curriculums.map((item) => {
                      const key = `${item.type}-${item.id ?? item.number}-${section.id}`;
                      const isActive = activeLesson?.key === key;
                      return (
                        <li key={key}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedKey(key);
                              setCurrentSecond(0);
                            }}
                            className={cn(
                              "flex w-full items-start gap-2.5 px-4 py-3 text-left text-sm transition-colors hover:bg-muted/50",
                              isActive && "bg-accent font-medium text-primary"
                            )}
                          >
                            {item.finished ? (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                            ) : (
                              <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                            )}
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <p className="line-clamp-2">{item.title}</p>
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                {item.type === "lecture" ? (
                                  <>
                                    <Video className="h-3 w-3" />
                                    <span>{item.formattedDuration}</span>
                                  </>
                                ) : (
                                  <>
                                    <HelpCircle className="h-3 w-3" />
                                    <span>Quiz</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
