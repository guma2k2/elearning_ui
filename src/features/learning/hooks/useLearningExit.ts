import { useMessages } from "@/i18n/LanguageProvider";
import { useSite } from "@/providers/SiteProvider";
import { ADMIN_ROUTES, ROUTES, SITES } from "@/utils/constants";

/** Where "Back" leads. The staff sites have no page "My learning". */
export function useLearningExit(): { href: string; label: string } {
  const { learning } = useMessages();
  return useSite().site === SITES.STUDENT
    ? { href: ROUTES.MY_LEARNING, label: learning.back }
    : { href: ADMIN_ROUTES.COURSES, label: learning.backToCourses };
}
