import { SearchForm } from "@/components/SearchForm";
import { Select } from "@/components/ui/Select";
import type { CourseFilters } from "@/features/teach/courseFilters";
import { useMessages } from "@/i18n/LanguageProvider";
import { COURSE_STATUS } from "@/utils/constants";

interface CourseFilterBarProps {
  filters: CourseFilters;
  onChange: (filters: CourseFilters) => void;
}

export function CourseFilterBar({ filters, onChange }: CourseFilterBarProps) {
  const { teach } = useMessages();

  const statusOptions = [
    { value: "", label: teach.allStatuses },
    { value: COURSE_STATUS.UNPUBLISHED, label: teach.draftOrNeedsChanges },
    { value: COURSE_STATUS.UNDER_REVIEW, label: teach.stages.inReview },
    { value: COURSE_STATUS.PUBLISHED, label: teach.stages.onSale },
  ];

  return (
    <div className="flex flex-wrap gap-3">
      <SearchForm
        label={teach.searchCourses}
        keyword={filters.keyword}
        onSearch={(keyword) => onChange({ ...filters, keyword, pageNum: 0 })}
      />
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
