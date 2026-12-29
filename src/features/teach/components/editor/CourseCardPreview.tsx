import { useWatch, type Control } from "react-hook-form";
import { Cover } from "@/features/teach/components/editor/CoverPicker";
import type { CoursePageFormValues } from "@/features/teach/schemas/teachSchemas";
import { useMessages } from "@/i18n/LanguageProvider";
import { formatCurrency } from "@/utils/format";

interface CourseCardPreviewProps {
  control: Control<CoursePageFormValues>;
  coverUrl: string | undefined;
  instructor: string;
}

/** Follows what is typed, also before it is saved. */
export function CourseCardPreview({
  control,
  coverUrl,
  instructor,
}: CourseCardPreviewProps) {
  const { common, editor } = useMessages();
  const [title, priceKind, price] = useWatch({
    control,
    name: ["courseTitle", "priceKind", "price"],
  });

  return (
    <aside className="hidden space-y-3 xl:block">
      <h2 className="font-medium">{editor.inCourseList}</h2>
      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="relative aspect-video bg-muted">
          <Cover url={coverUrl} />
        </div>
        <div className="flex flex-col gap-1 break-words p-4">
          <p className="text-base font-semibold leading-snug">{title}</p>
          <p className="text-xs text-muted-foreground">{instructor}</p>
          <p className="pt-2 text-base font-bold tabular-nums">
            {priceKind === "free" ? common.free : formatCurrency(Number(price))}
          </p>
        </div>
      </div>
    </aside>
  );
}
