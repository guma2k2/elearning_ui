import { cn } from "@/utils/cn";

interface ScopeChipsProps<TScope extends string> {
  label: string;
  options: { value: TScope; label: string }[];
  value: TScope;
  onChange: (value: TScope) => void;
}

/** Chooses for which part of the course notes or questions are shown. */
export function ScopeChips<TScope extends string>({
  label,
  options,
  value,
  onChange,
}: ScopeChipsProps<TScope>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          aria-pressed={option.value === value}
          className={cn(
            "h-9 rounded-full border px-3.5 text-sm font-medium hover:border-primary hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            option.value === value
              ? "border-primary bg-accent text-primary"
              : "border-input"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
