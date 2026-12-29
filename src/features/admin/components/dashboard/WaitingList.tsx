import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Skeleton } from "@/components/ui/Skeleton";
import { useCourseCountQuery } from "@/features/admin/api/coursesApi";
import {
  usePaymentReviewCountQuery,
  useRefundCountQuery,
  useUnmatchedTransferCountQuery,
} from "@/features/admin/api/paymentsApi";
import { useDuePayoutCountQuery } from "@/features/admin/api/payoutsApi";
import { useWaitingReviewCountQuery } from "@/features/admin/api/reviewsApi";
import { adminCoursesRoute } from "@/features/admin/courseFilters";
import { paymentsRoute } from "@/features/admin/paymentFilters";
import { getPayoutMonths } from "@/features/admin/payoutFilters";
import { reviewsRoute } from "@/features/admin/reviewFilters";
import { useLanguage, useMessages } from "@/i18n/LanguageProvider";
import { ADMIN_ROUTES } from "@/utils/constants";

export function WaitingList() {
  const { waiting } = useMessages().admin;
  const language = useLanguage();
  const works = [
    {
      key: "inReview",
      query: useCourseCountQuery("inReview"),
      getText: waiting.coursesToReview,
      href: adminCoursesRoute({ view: "inReview", keyword: "", pageNum: 0 }),
    },
    {
      key: "edited",
      query: useCourseCountQuery("edited"),
      getText: waiting.editedCourses,
      href: adminCoursesRoute({ view: "edited", keyword: "", pageNum: 0 }),
    },
    {
      key: "reviews",
      query: useWaitingReviewCountQuery(),
      getText: waiting.reviewsToApprove,
      href: reviewsRoute({ view: "waiting", keyword: "", pageNum: 0 }),
    },
    {
      key: "payments",
      query: usePaymentReviewCountQuery(),
      getText: waiting.paymentsToCheck,
      href: paymentsRoute({ view: "check", pageNum: 0 }),
    },
    {
      key: "transfers",
      query: useUnmatchedTransferCountQuery(),
      getText: waiting.transfers,
      href: paymentsRoute({ view: "transfers", pageNum: 0 }),
    },
    {
      key: "refunds",
      query: useRefundCountQuery(),
      getText: waiting.refundsToSend,
      href: ADMIN_ROUTES.REFUNDS,
    },
    {
      key: "payouts",
      query: useDuePayoutCountQuery(getPayoutMonths(new Date())[0]),
      getText: waiting.instructorsToPay,
      href: ADMIN_ROUTES.PAYOUTS,
    },
  ];

  // Also after a number that is only out of date, because 0 would hide new work.
  const failedQueries = works
    .map(({ query }) => query)
    .filter(({ isError }) => isError);
  const shownWorks = works.filter(
    ({ query }) => query.isPending || (query.data?.totalElements ?? 0) > 0
  );

  return (
    <section aria-labelledby="waiting" className="space-y-3">
      <h2 id="waiting" className="text-lg font-semibold">
        {waiting.title}
      </h2>
      {shownWorks.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-3">
          {shownWorks.map(({ key, query, getText, href }) => (
            <li key={key}>
              {query.data ? (
                <Link
                  href={href}
                  className="group flex min-h-14 items-center gap-3 rounded-lg bg-warning-subtle py-2 pl-4 pr-3 font-medium text-warning-subtle-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <strong className="text-2xl font-bold tabular-nums">
                    {query.data.totalElements.toLocaleString(language)}
                  </strong>{" "}
                  <span className="min-w-0 flex-1 underline-offset-4 group-hover:underline">
                    {getText(query.data.totalElements)}
                  </span>
                  <ChevronRight className="h-[18px] w-[18px] shrink-0" aria-hidden />
                </Link>
              ) : (
                <Skeleton className="h-14" />
              )}
            </li>
          ))}
        </ul>
      )}
      {failedQueries.length > 0 && (
        <LoadErrorAlert
          title={waiting.loadFailed}
          onRetry={() => failedQueries.forEach(({ refetch }) => void refetch())}
        />
      )}
      {shownWorks.length === 0 && failedQueries.length === 0 && (
        <p className="text-muted-foreground">{waiting.nothing}</p>
      )}
    </section>
  );
}
