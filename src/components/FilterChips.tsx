import { cn } from "@/utils/cn";

interface FilterChipsProps<TValue extends string> {
  label: string;
  options: { value: TValue; label: string; count?: number }[];
  value: TValue;
  onChange: (value: TValue) => void;
}

/** Buttons that choose what a list shows. */
export function FilterChips<TValue extends string>({
  label,
  options,
  value,
  onChange,
}: FilterChipsProps<TValue>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          aria-pressed={option.value === value}
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm font-medium hover:border-primary hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            option.value === value
              ? "border-primary bg-accent text-primary"
              : "border-input"
          )}
        >
          {option.label}
          {!!option.count && (
            <span className="min-w-5 rounded-full bg-primary px-1.5 text-center text-xs font-semibold leading-5 tabular-nums text-primary-foreground">
              {option.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
