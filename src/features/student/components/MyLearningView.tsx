"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { EmptyPanel } from "@/components/EmptyPanel";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { CardGridSkeleton } from "@/components/skeletons/CardGridSkeleton";
import { Button } from "@/components/ui/Button";
import { useMyLearningQuery } from "@/features/student/api/studentApi";
import { LearningCard } from "@/features/student/components/LearningCard";
import { ReviewDialog } from "@/features/student/components/ReviewDialog";
import { useMessages } from "@/i18n/LanguageProvider";
import { ROUTES } from "@/utils/constants";

interface MyLearningPageProps {
  /** Without it, the number of courses is not known or zero. */
  courseCount?: number;
  children: ReactNode;
}

function MyLearningPage({ courseCount, children }: MyLearningPageProps) {
  const { course, header, myLearning } = useMessages();

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-12 pt-8 text-sm sm:px-6 lg:px-8 lg:pb-[72px] lg:pt-10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-balance text-3xl font-bold tracking-tight">
            {header.myLearning}
          </h1>
          {courseCount && (
            <p className="text-muted-foreground">
              {myLearning.count(course.courses(courseCount))}
            </p>
          )}
        </div>
        {courseCount && (
          <Button
            variant="link"
            className="h-auto whitespace-normal p-0 text-right"
            asChild
          >
            <Link href={ROUTES.COURSES_SEARCH}>{myLearning.browseMore}</Link>
          </Button>
        )}
      </div>
      {children}
    </div>
  );
}

export function MyLearningView() {
  const { common, myLearning } = useMessages();
  const learningQuery = useMyLearningQuery();
  const [reviewItemId, setReviewItemId] = useState<number | null>(null);

  if (learningQuery.isPending) {
    return (
      <MyLearningPage>
        <CardGridSkeleton count={4} showProgress />
      </MyLearningPage>
    );
  }

  if (learningQuery.isLoadingError) {
    return (
      <MyLearningPage>
        <LoadErrorAlert
          title={myLearning.loadFailed}
          onRetry={learningQuery.refetch}
        />
      </MyLearningPage>
    );
  }

  const items = learningQuery.data;
  if (items.length === 0) {
    return (
      <MyLearningPage>
        <EmptyPanel
          icon={BookOpen}
          title={myLearning.emptyTitle}
          text={myLearning.emptyText}
        >
          <Button size="lg" asChild>
            <Link href={ROUTES.COURSES_SEARCH}>{common.findCourse}</Link>
          </Button>
        </EmptyPanel>
      </MyLearningPage>
    );
  }

  const reviewItem = items.find((item) => item.id === reviewItemId);

  return (
    <MyLearningPage courseCount={items.length}>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-5">
        {items.map((item) => (
          <LearningCard
            key={item.id}
            item={item}
            onReview={() => setReviewItemId(item.id)}
          />
        ))}
      </ul>

      {reviewItem && (
        <ReviewDialog
          item={reviewItem}
          onClose={() => setReviewItemId(null)}
        />
      )}
    </MyLearningPage>
  );
}
