import { Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { useTogglePromotionCourseMutation } from "@/features/admin/api/promotionsApi";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import type { CourseAssignPromotion } from "@/types/admin";
import { getApiErrorMessage } from "@/types/api";

interface PromotionCourseItemProps {
  promotionId: number;
  course: CourseAssignPromotion;
}

export function PromotionCourseItem({
  promotionId,
  course,
}: PromotionCourseItemProps) {
  const { admin, apiErrors, teach } = useMessages();
  const { title, assigned } = course;
  const { mutate, isPending } = useTogglePromotionCourseMutation(
    promotionId,
    course
  );
  const submitOnce = useSubmitOnce(isPending);
  const texts = admin.promotions;

  const toggle = () =>
    submitOnce(() =>
      mutate(undefined, {
        onSuccess: () =>
          toast.success(assigned ? texts.removed : texts.assigned),
        onError: (error) =>
          toast.error(getApiErrorMessage(error, teach.tryLater, apiErrors)),
      })
    );

  return (
    <li className="flex min-h-[68px] items-center justify-between gap-4 py-3.5">
      <div className="min-w-0 break-words">
        <h2 className="font-semibold">{title}</h2>
        {assigned && (
          <p className="flex items-center gap-1 pt-0.5 text-xs text-success-subtle-foreground">
            <Check className="h-3.5 w-3.5" />
            {texts.included}
          </p>
        )}
      </div>
      <Button
        type="button"
        size="sm"
        variant={assigned ? "ghost" : "outline"}
        disabled={isPending}
        onClick={toggle}
        aria-label={
          assigned ? texts.removeCourse(title) : texts.assignCourse(title)
        }
      >
        {assigned ? texts.remove : texts.assign}
      </Button>
    </li>
  );
}
