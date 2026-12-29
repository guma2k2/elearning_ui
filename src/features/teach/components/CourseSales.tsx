import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Skeleton } from "@/components/ui/Skeleton";
import { useCourseSalesQuery } from "@/features/teach/api/statisticsApi";
import { ReportButton } from "@/features/teach/components/ReportButton";
import { SalesTable } from "@/features/teach/components/SalesTable";
import type { SalesPeriod } from "@/features/teach/salesPeriod";
import { useLanguage, useMessages } from "@/i18n/LanguageProvider";
import type { CourseStatistic } from "@/types/admin";
import { formatCurrency } from "@/utils/format";

interface CourseSalesProps {
  period: SalesPeriod;
  periodName: string;
}

export function CourseSales({ period, periodName }: CourseSalesProps) {
  const { sales } = useMessages();
  const language = useLanguage();
  const salesQuery = useCourseSalesQuery(period);

  const renderCourses = (courses: readonly CourseStatistic[]) =>
    courses.length > 0 ? (
      <SalesTable
        label={sales.salesByCourse(periodName)}
        heads={[sales.course, sales.sold, sales.revenue]}
        rows={courses.map(({ courseId, course, quantity, price }) => ({
          key: courseId,
          cells: [
            course,
            quantity.toLocaleString(language),
            formatCurrency(price),
          ],
        }))}
      />
    ) : (
      <p className="text-muted-foreground">{sales.nothingSold}</p>
    );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h3 className="text-lg font-semibold">
          {sales.salesByCourse(periodName)}
        </h3>
        <ReportButton
          report="courses"
          period={period}
          hasSales={!!salesQuery.data?.length}
        />
      </div>
      {salesQuery.isLoadingError ? (
        <LoadErrorAlert
          title={sales.coursesFailed}
          onRetry={salesQuery.refetch}
        />
      ) : salesQuery.data ? (
        renderCourses(salesQuery.data)
      ) : (
        <Skeleton className="h-32" />
      )}
    </>
  );
}
