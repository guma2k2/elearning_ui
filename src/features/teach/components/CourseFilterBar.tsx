import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search } from "lucide-react";
import { FormInput } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import type { CourseFilters } from "@/features/teach/courseFilters";
import {
  courseSearchSchema,
  type CourseSearchFormValues,
} from "@/features/teach/schemas/teachSchemas";
import { useMessages } from "@/i18n/LanguageProvider";
import { COURSE_STATUS } from "@/utils/constants";

interface CourseFilterBarProps {
  filters: CourseFilters;
  onChange: (filters: CourseFilters) => void;
}

export function CourseFilterBar({ filters, onChange }: CourseFilterBarProps) {
  const { header, teach } = useMessages();
  const { control, handleSubmit } = useForm<CourseSearchFormValues>({
    resolver: zodResolver(courseSearchSchema),
    values: { keyword: filters.keyword },
  });

  const statusOptions = [
    { value: "", label: teach.allStatuses },
    { value: COURSE_STATUS.UNPUBLISHED, label: teach.draftOrNeedsChanges },
    { value: COURSE_STATUS.UNDER_REVIEW, label: teach.stages.inReview },
    { value: COURSE_STATUS.PUBLISHED, label: teach.stages.onSale },
  ];

  return (
    <div className="flex flex-wrap gap-3">
      <form
        role="search"
        onSubmit={handleSubmit(({ keyword }) =>
          onChange({ ...filters, keyword, pageNum: 0 })
        )}
        className="flex h-11 max-w-[400px] flex-[1_1_220px] items-center rounded-lg bg-muted pl-1 pr-0.5 focus-within:ring-2 focus-within:ring-ring"
      >
        <div className="min-w-0 flex-1">
          <FormInput
            control={control}
            name="keyword"
            type="search"
            placeholder={teach.searchCourses}
            aria-label={teach.searchCourses}
            className="text-ellipsis border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </div>
        <Button
          type="submit"
          size="icon"
          variant="ghost"
          aria-label={header.searchButton}
        >
          <Search className="h-[18px] w-[18px]" />
        </Button>
      </form>
      <div className="w-56">
        <Select
          aria-label={teach.status}
          className="h-11"
          options={statusOptions}
          value={filters.status ?? ""}
          onChange={(event) =>
            onChange({
              ...filters,
              status: Object.values(COURSE_STATUS).find(
                (value) => value === event.target.value
              ),
              pageNum: 0,
            })
          }
        />
      </div>
    </div>
  );
}
