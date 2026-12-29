import {
  BookOpen,
  GraduationCap,
  ReceiptText,
  Star,
  type LucideIcon,
} from "lucide-react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Card, CardContent } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { useDashboardStatsQuery } from "@/features/admin/api/adminApi";
import type { DashboardStats } from "@/types/admin";
import { cn } from "@/utils/cn";

const STAT_CARDS: readonly {
  key: keyof DashboardStats;
  label: string;
  icon: LucideIcon;
  iconColor: string;
}[] = [
  {
    key: "totalOrders",
    label: "Total orders",
    icon: ReceiptText,
    iconColor: "text-primary/70",
  },
  {
    key: "totalStudents",
    label: "Total students",
    icon: GraduationCap,
    iconColor: "text-primary/70",
  },
  {
    key: "totalCourses",
    label: "Total courses",
    icon: BookOpen,
    iconColor: "text-primary/70",
  },
  {
    key: "totalReviews",
    label: "Total reviews",
    icon: Star,
    iconColor: "text-rating",
  },
];

export function DashboardStatCards() {
  const statsQuery = useDashboardStatsQuery();

  if (statsQuery.isLoadingError) {
    return (
      <LoadErrorAlert
        title="Unable to load the totals."
        onRetry={statsQuery.refetch}
      />
    );
  }

  return (
    <div
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      aria-busy={statsQuery.isPending}
    >
      {STAT_CARDS.map(({ key, label, icon: Icon, iconColor }) => (
        <Card key={key}>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                {label}
              </p>
              {statsQuery.data ? (
                <p className="mt-1 text-2xl font-bold">
                  {statsQuery.data[key]}
                </p>
              ) : (
                <Skeleton className="mt-1 h-8 w-16" />
              )}
            </div>
            <Icon className={cn("h-8 w-8", iconColor)} aria-hidden />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
