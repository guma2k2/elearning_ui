import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Skeleton } from "@/components/ui/Skeleton";
import { useTotalsQuery } from "@/features/teach/api/statisticsApi";
import { useLanguage, useMessages } from "@/i18n/LanguageProvider";

export function DashboardTotals() {
  const { sales } = useMessages();
  const language = useLanguage();
  const totalsQuery = useTotalsQuery();
  const totals = totalsQuery.data;

  if (totalsQuery.isLoadingError) {
    return (
      <LoadErrorAlert
        title={sales.totalsFailed}
        onRetry={totalsQuery.refetch}
      />
    );
  }

  const figures = [
    { name: sales.orders, value: totals?.totalOrders },
    { name: sales.students, value: totals?.totalStudents },
    { name: sales.courses, value: totals?.totalCourses },
    { name: sales.approvedReviews, value: totals?.totalReviews },
  ];

  return (
    <section aria-labelledby="totals" className="space-y-3">
      <h2 id="totals" className="text-muted-foreground">
        {sales.allTime}
      </h2>
      <dl
        aria-busy={totalsQuery.isPending}
        className="grid grid-cols-2 gap-x-6 gap-y-5 border-y py-5 sm:grid-cols-4"
      >
        {figures.map(({ name, value }) => (
          <div key={name}>
            <dt className="text-muted-foreground">{name}</dt>
            <dd className="text-2xl font-semibold tracking-tight">
              {value === undefined ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                value.toLocaleString(language)
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
