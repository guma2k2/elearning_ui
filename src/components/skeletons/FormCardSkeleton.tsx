"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMessages } from "@/i18n/LanguageProvider";
import { cn } from "@/utils/cn";

interface FormCardSkeletonProps {
  fields?: number;
  className?: string;
}

export function FormCardSkeleton({
  fields = 4,
  className,
}: FormCardSkeletonProps) {
  const { common } = useMessages();
  const fieldIndexes = Array.from({ length: fields }, (_, i) => i);

  return (
    <Card aria-busy="true" aria-label={common.loading} className={cn(className)}>
      <CardHeader className="space-y-2">
        <Skeleton className="h-6 w-44" />
        <Skeleton className="h-4 w-64" />
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-4">
          {fieldIndexes.map((idx) => (
            <div key={idx} className="space-y-2">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          ))}
        </div>
        <Skeleton className="h-10 w-32 rounded-md" />
      </CardContent>
    </Card>
  );
}
