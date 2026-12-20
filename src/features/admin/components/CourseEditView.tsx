"use client";

import { useState, type ChangeEvent } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  HelpCircle,
  Loader2,
  Plus,
  Trash2,
  Video,
} from "lucide-react";
import {
  FormCheckbox,
  FormInput,
  FormSelect,
  FormTextarea,
} from "@/components/Form";
import { FormCardSkeleton } from "@/components/skeletons/FormCardSkeleton";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import {
  Dialog,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldGroup } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  useAdminCourseDetailQuery,
  useAdminParentCategoriesQuery,
  useSaveLectureMutation,
  useSaveQuestionMutation,
  useSaveQuizMutation,
  useSaveSectionMutation,
  useTopicsByCategoryQuery,
  useUpdateCourseMutation,
} from "@/features/admin/api/adminApi";
import {
  courseLandingSchema,
  lectureSchema,
  questionSchema,
  quizSchema,
  sectionSchema,
  type CourseLandingFormValues,
  type LectureFormValues,
  type QuestionFormValues,
  type QuizFormValues,
  type SectionFormValues,
} from "@/features/admin/schemas/adminSchemas";
import type { Course, LectureItem, QuizItem, Section } from "@/types/course";
import { ADMIN_ROUTES, COURSE_LEVELS } from "@/utils/constants";

interface CourseEditViewProps {
  courseId: number;
}

const CORRECT_ANSWER_OPTIONS = [
  { value: "0", label: "Answer A" },
  { value: "1", label: "Answer B" },
  { value: "2", label: "Answer C" },
  { value: "3", label: "Answer D" },
] as const;

export function CourseEditView({ courseId }: CourseEditViewProps) {
  const courseQuery = useAdminCourseDetailQuery(courseId);
  const [activeTab, setActiveTab] = useState<
    "learners" | "curriculum" | "landing"
  >("landing");

  if (courseQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-8 w-72" />
        </div>
        <div className="flex gap-2 border-b pb-3">
          <Skeleton className="h-8 w-36 rounded-md" />
          <Skeleton className="h-8 w-28 rounded-md" />
          <Skeleton className="h-8 w-28 rounded-md" />
        </div>
        <FormCardSkeleton fields={6} className="max-w-3xl" />
      </div>
    );
  }

  if (courseQuery.isError || !courseQuery.data) {
    return (
      <div className="space-y-4 py-12 text-center">
        <h1 className="text-xl font-semibold">Course not found</h1>
        <Button asChild>
          <Link href={ADMIN_ROUTES.COURSES}>Back to courses</Link>
        </Button>
      </div>
    );
  }

  const course = courseQuery.data;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Link
          href={ADMIN_ROUTES.COURSES}
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to courses
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">{course.title}</h1>
      </div>

      <div className="flex flex-wrap gap-2 border-b pb-3">
        <Button
          type="button"
          size="sm"
          variant={activeTab === "learners" ? "default" : "ghost"}
          onClick={() => setActiveTab("learners")}
        >
          Intended Learners
        </Button>
        <Button
          type="button"
          size="sm"
          variant={activeTab === "curriculum" ? "default" : "ghost"}
          onClick={() => setActiveTab("curriculum")}
        >
          Curriculum
        </Button>
        <Button
          type="button"
          size="sm"
          variant={activeTab === "landing" ? "default" : "ghost"}
          onClick={() => setActiveTab("landing")}
        >
          Landing Page
        </Button>
      </div>

      {activeTab === "learners" && <IntendedLearnersTab course={course} />}
      {activeTab === "curriculum" && <CurriculumTab course={course} />}
      {activeTab === "landing" && <LandingPageTab course={course} />}
    </div>
  );
}

function IntendedLearnersTab({ course }: { course: Course }) {
  const updateMutation = useUpdateCourseMutation(course.id);
  const [objectives, setObjectives] = useState<string[]>(
    course.objectives?.length ? course.objectives : [""]
  );
  const [requirements, setRequirements] = useState<string[]>(
    course.requirements?.length ? course.requirements : [""]
  );
  const [targetAudiences, setTargetAudiences] = useState<string[]>(
    course.targetAudiences?.length ? course.targetAudiences : [""]
  );

  const handleSave = () => {
    updateMutation.mutate({
      payload: {
        id: course.id,
        title: course.title,
        headline: course.headline,
        description: course.description,
        level: course.level,
        categoryId: course.categoryId,
        topicId: course.topicId,
        price: course.price,
        free: Boolean(course.free),
        isPublish: course.isPublish,
        image: course.imageURL || course.image,
        objectives: objectives.map((s) => s.trim()).filter(Boolean),
        requirements: requirements.map((s) => s.trim()).filter(Boolean),
        targetAudiences: targetAudiences.map((s) => s.trim()).filter(Boolean),
      },
    });
  };

  const renderListEditor = (
    title: string,
    items: string[],
    setItems: (next: string[]) => void,
    placeholder: string
  ) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">{title}</CardTitle>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setItems([...items, ""])}
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </Button>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {items.map((item, idx) => (
          <div key={idx} className="flex gap-2">
            <input
              type="text"
              value={item}
              placeholder={placeholder}
              onChange={(event) => {
                const next = [...items];
                next[idx] = event.target.value;
                setItems(next);
              }}
              className="flex h-10 flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setItems(items.filter((_, i) => i !== idx))}
              aria-label="Remove item"
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );

  return (
    <div className="max-w-3xl space-y-5">
      {renderListEditor(
        "What students will learn",
        objectives,
        setObjectives,
        "Example: Build full-stack Next.js apps"
      )}
      {renderListEditor(
        "Requirements",
        requirements,
        setRequirements,
        "Example: Basic JavaScript knowledge"
      )}
      {renderListEditor(
        "Who this course is for",
        targetAudiences,
        setTargetAudiences,
        "Example: Frontend developers transitioning to Next.js"
      )}
      <Button
        type="button"
        onClick={handleSave}
        disabled={updateMutation.isPending}
      >
        {updateMutation.isPending && (
          <Loader2 className="h-4 w-4 animate-spin" />
        )}
        Save intended learners
      </Button>
    </div>
  );
}

function CurriculumTab({ course }: { course: Course }) {
  const saveSectionMutation = useSaveSectionMutation(course.id);
  const saveLectureMutation = useSaveLectureMutation(course.id);
  const saveQuizMutation = useSaveQuizMutation(course.id);
  const saveQuestionMutation = useSaveQuestionMutation(course.id);

  const [sectionDialog, setSectionDialog] = useState<{
    open: boolean;
    editing?: Section;
  }>({ open: false });
  const [lectureDialog, setLectureDialog] = useState<{
    open: boolean;
    sectionId: number;
    editing?: LectureItem;
  }>({ open: false, sectionId: 0 });
  const [quizDialog, setQuizDialog] = useState<{
    open: boolean;
    sectionId: number;
    editing?: QuizItem;
  }>({ open: false, sectionId: 0 });
  const [questionDialog, setQuestionDialog] = useState<{
    open: boolean;
    quizId: number;
  }>({ open: false, quizId: 0 });
  const [videoFile, setVideoFile] = useState<File | null>(null);

  const sectionForm = useForm<SectionFormValues>({
    resolver: zodResolver(sectionSchema),
    values: sectionDialog.editing
      ? {
          title: sectionDialog.editing.title,
          objective: sectionDialog.editing.objective,
          number: sectionDialog.editing.number,
        }
      : { title: "", objective: "", number: course.sections.length + 1 },
  });

  const lectureForm = useForm<LectureFormValues>({
    resolver: zodResolver(lectureSchema),
    values: lectureDialog.editing
      ? {
          title: lectureDialog.editing.title,
          lectureDetails: lectureDialog.editing.lectureDetails ?? "",
          number: lectureDialog.editing.number,
          duration: lectureDialog.editing.duration ?? 0,
        }
      : { title: "", lectureDetails: "", number: 1, duration: 0 },
  });

  const quizForm = useForm<QuizFormValues>({
    resolver: zodResolver(quizSchema),
    values: quizDialog.editing
      ? {
          title: quizDialog.editing.title,
          description: quizDialog.editing.description,
          number: quizDialog.editing.number,
        }
      : { title: "", description: "", number: 1 },
  });

  const questionForm = useForm<QuestionFormValues>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      title: "",
      answerA: "",
      answerB: "",
      answerC: "",
      answerD: "",
      correctIndex: "0",
    },
  });

  const handleVideoChange = (event: ChangeEvent<HTMLInputElement>) => {
    setVideoFile(event.target.files?.[0] ?? null);
  };

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex justify-end">
        <Button
          type="button"
          onClick={() => setSectionDialog({ open: true })}
        >
          <Plus className="h-4 w-4" />
          Add section
        </Button>
      </div>

      {course.sections.length === 0 ? (
        <p className="rounded-xl border border-dashed bg-muted/30 p-10 text-center text-sm text-muted-foreground">
          No sections created yet.
        </p>
      ) : (
        <div className="space-y-4">
          {course.sections.map((section) => (
            <Card key={section.id}>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
                <div>
                  <CardTitle className="text-base">
                    Section {section.number}: {section.title}
                  </CardTitle>
                  {section.objective && (
                    <p className="text-xs text-muted-foreground">
                      {section.objective}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setSectionDialog({ open: true, editing: section })
                    }
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setVideoFile(null);
                      setLectureDialog({ open: true, sectionId: section.id });
                    }}
                  >
                    <Video className="h-3.5 w-3.5" />
                    Add lecture
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setQuizDialog({ open: true, sectionId: section.id })
                    }
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    Add quiz
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="divide-y border-t pt-2">
                {section.curriculums.length === 0 ? (
                  <p className="py-3 text-xs text-muted-foreground">
                    No lectures or quizzes in this section yet.
                  </p>
                ) : (
                  section.curriculums.map((item) => (
                    <div
                      key={`${item.type}-${item.id ?? item.number}`}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                    >
                      <div className="flex items-center gap-2">
                        {item.type === "lecture" ? (
                          <Video className="h-4 w-4 text-primary" />
                        ) : (
                          <HelpCircle className="h-4 w-4 text-amber-500" />
                        )}
                        <span>{item.title}</span>
                      </div>
                      <div className="flex gap-2">
                        {item.type === "lecture" ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setVideoFile(null);
                              setLectureDialog({
                                open: true,
                                sectionId: section.id,
                                editing: item,
                              });
                            }}
                          >
                            Edit
                          </Button>
                        ) : (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                setQuestionDialog({
                                  open: true,
                                  quizId: item.id ?? 0,
                                })
                              }
                            >
                              + Question
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                setQuizDialog({
                                  open: true,
                                  sectionId: section.id,
                                  editing: item,
                                })
                              }
                            >
                              Edit
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={sectionDialog.open}
        onOpenChange={(open) => setSectionDialog({ open })}
      >
        <DialogHeader>
          <DialogTitle>
            {sectionDialog.editing ? "Edit section" : "Add section"}
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={sectionForm.handleSubmit((values) =>
            saveSectionMutation.mutate(
              {
                id: sectionDialog.editing?.id,
                payload: { ...values, courseId: course.id },
              },
              { onSuccess: () => setSectionDialog({ open: false }) }
            )
          )}
          noValidate
        >
          <FieldGroup className="gap-4">
            <FormInput control={sectionForm.control} name="title" label="Title" />
            <FormInput
              control={sectionForm.control}
              name="number"
              label="Order number"
              type="number"
            />
            <FormTextarea
              control={sectionForm.control}
              name="objective"
              label="Objective"
              rows={2}
            />
          </FieldGroup>
          <DialogFooter>
            <Button type="submit" disabled={saveSectionMutation.isPending}>
              Save section
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      <Dialog
        open={lectureDialog.open}
        onOpenChange={(open) =>
          setLectureDialog((prev) => ({ ...prev, open }))
        }
      >
        <DialogHeader>
          <DialogTitle>
            {lectureDialog.editing ? "Edit lecture" : "Add lecture"}
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={lectureForm.handleSubmit((values) =>
            saveLectureMutation.mutate(
              {
                id: lectureDialog.editing?.id,
                videoFile,
                payload: {
                  ...values,
                  sectionId: lectureDialog.sectionId,
                  video: lectureDialog.editing?.videoId,
                },
              },
              {
                onSuccess: () =>
                  setLectureDialog({ open: false, sectionId: 0 }),
              }
            )
          )}
          noValidate
        >
          <FieldGroup className="gap-4">
            <FormInput control={lectureForm.control} name="title" label="Title" />
            <FormInput
              control={lectureForm.control}
              name="number"
              label="Order number"
              type="number"
            />
            <FormInput
              control={lectureForm.control}
              name="duration"
              label="Duration (seconds)"
              type="number"
            />
            <FormTextarea
              control={lectureForm.control}
              name="lectureDetails"
              label="Details"
              rows={3}
            />
            <div className="space-y-1.5">
              <label className="text-sm font-medium">
                Video file (optional)
              </label>
              <input
                type="file"
                accept="video/*"
                onChange={handleVideoChange}
                className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border file:border-input file:bg-background file:px-3 file:py-1.5 file:text-xs file:font-medium"
              />
            </div>
          </FieldGroup>
          <DialogFooter>
            <Button type="submit" disabled={saveLectureMutation.isPending}>
              {saveLectureMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Save lecture
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      <Dialog
        open={quizDialog.open}
        onOpenChange={(open) => setQuizDialog((prev) => ({ ...prev, open }))}
      >
        <DialogHeader>
          <DialogTitle>
            {quizDialog.editing ? "Edit quiz" : "Add quiz"}
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={quizForm.handleSubmit((values) =>
            saveQuizMutation.mutate(
              {
                id: quizDialog.editing?.id,
                payload: { ...values, sectionId: quizDialog.sectionId },
              },
              { onSuccess: () => setQuizDialog({ open: false, sectionId: 0 }) }
            )
          )}
          noValidate
        >
          <FieldGroup className="gap-4">
            <FormInput control={quizForm.control} name="title" label="Title" />
            <FormInput
              control={quizForm.control}
              name="number"
              label="Order number"
              type="number"
            />
            <FormTextarea
              control={quizForm.control}
              name="description"
              label="Description"
              rows={3}
            />
          </FieldGroup>
          <DialogFooter>
            <Button type="submit" disabled={saveQuizMutation.isPending}>
              Save quiz
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      <Dialog
        open={questionDialog.open}
        onOpenChange={(open) =>
          setQuestionDialog((prev) => ({ ...prev, open }))
        }
      >
        <DialogHeader>
          <DialogTitle>Add quiz question</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={questionForm.handleSubmit((values) => {
            const correctIdx = Number(values.correctIndex);
            const rawAnswers = [
              values.answerA,
              values.answerB,
              values.answerC,
              values.answerD,
            ];
            const answers = rawAnswers
              .map((text, idx) => ({
                answerText: text,
                correct: idx === correctIdx,
              }))
              .filter((item) => item.answerText.length > 0);
            saveQuestionMutation.mutate(
              {
                payload: {
                  title: values.title,
                  quizId: questionDialog.quizId,
                  answers,
                },
              },
              {
                onSuccess: () => {
                  questionForm.reset();
                  setQuestionDialog({ open: false, quizId: 0 });
                },
              }
            );
          })}
          noValidate
        >
          <FieldGroup className="gap-4">
            <FormTextarea
              control={questionForm.control}
              name="title"
              label="Question"
              rows={2}
            />
            <FormInput
              control={questionForm.control}
              name="answerA"
              label="Answer A"
            />
            <FormInput
              control={questionForm.control}
              name="answerB"
              label="Answer B"
            />
            <FormInput
              control={questionForm.control}
              name="answerC"
              label="Answer C (optional)"
            />
            <FormInput
              control={questionForm.control}
              name="answerD"
              label="Answer D (optional)"
            />
            <FormSelect
              control={questionForm.control}
              name="correctIndex"
              label="Correct answer"
              options={CORRECT_ANSWER_OPTIONS}
            />
          </FieldGroup>
          <DialogFooter>
            <Button type="submit" disabled={saveQuestionMutation.isPending}>
              Save question
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}

function LandingPageTab({ course }: { course: Course }) {
  const parentsQuery = useAdminParentCategoriesQuery();
  const updateMutation = useUpdateCourseMutation(course.id);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const form = useForm<CourseLandingFormValues>({
    resolver: zodResolver(courseLandingSchema),
    values: {
      title: course.title,
      headline: course.headline ?? "",
      description: course.description ?? "",
      level: course.level ?? "AllLevel",
      categoryId: String(course.categoryId || ""),
      topicId: String(course.topicId || ""),
      price: course.price,
      free: Boolean(course.free),
      isPublish: Boolean(course.isPublish),
    },
  });

  const selectedCatId = useWatch({
    control: form.control,
    name: "categoryId",
  });
  const topicsQuery = useTopicsByCategoryQuery(
    selectedCatId ? Number(selectedCatId) : undefined
  );

  const categoryOptions = (parentsQuery.data ?? []).flatMap((parent) => [
    { value: String(parent.id), label: parent.name },
    ...parent.childrens.map((child) => ({
      value: String(child.id),
      label: `— ${child.name}`,
    })),
  ]);

  const topicOptions = (topicsQuery.data ?? []).map((topic) => ({
    value: String(topic.id),
    label: topic.name,
  }));

  const onSave = (values: CourseLandingFormValues) => {
    updateMutation.mutate({
      imageFile,
      payload: {
        id: course.id,
        title: values.title,
        headline: values.headline,
        description: values.description,
        level: values.level,
        categoryId: Number(values.categoryId),
        topicId: Number(values.topicId),
        price: values.free ? 0 : values.price,
        free: values.free,
        isPublish: values.isPublish,
        image: course.imageURL || course.image,
        objectives: course.objectives,
        requirements: course.requirements,
        targetAudiences: course.targetAudiences,
      },
    });
  };

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle className="text-lg">Course Landing Page</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSave)} noValidate>
          <FieldGroup className="gap-4">
            <FormInput control={form.control} name="title" label="Title" />
            <FormInput control={form.control} name="headline" label="Headline" />
            <FormTextarea
              control={form.control}
              name="description"
              label="Description"
              rows={5}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormSelect
                control={form.control}
                name="level"
                label="Level"
                options={COURSE_LEVELS}
              />
              <FormInput
                control={form.control}
                name="price"
                label="Price (VND)"
                type="number"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormSelect
                control={form.control}
                name="categoryId"
                label="Category"
                options={categoryOptions}
              />
              <FormSelect
                control={form.control}
                name="topicId"
                label="Topic"
                options={topicOptions}
              />
            </div>
            <div className="flex flex-wrap gap-6">
              <FormCheckbox
                control={form.control}
                name="free"
                label="Free course"
              />
              <FormCheckbox
                control={form.control}
                name="isPublish"
                label="Published"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">
                Cover image (optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(event) =>
                  setImageFile(event.target.files?.[0] ?? null)
                }
                className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border file:border-input file:bg-background file:px-3 file:py-1.5 file:text-xs file:font-medium"
              />
            </div>
            <div>
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Save landing page
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
