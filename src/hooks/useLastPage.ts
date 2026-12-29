import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { PageResponse } from "@/types/api";

/**
 * Opens the last page when the chosen one does not exist anymore, for example
 * after its last row was deleted. Returns true until the list has moved.
 */
export function useLastPage(
  page: PageResponse<unknown> | undefined,
  getPageRoute: (pageNum: number) => string
): boolean {
  const router = useRouter();
  const lastPage = Math.max((page?.totalPages ?? 1) - 1, 0);
  const isTooFar = page !== undefined && page.pageNumber > lastPage;
  const lastPageRoute = getPageRoute(lastPage);

  useEffect(() => {
    if (isTooFar) router.replace(lastPageRoute);
  }, [isTooFar, lastPageRoute, router]);

  return isTooFar;
}
