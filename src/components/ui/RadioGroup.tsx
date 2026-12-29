import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export interface RadioOption {
  label: string;
  value: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  name: string;
  options: ReadonlyArray<RadioOption>;
  value: string;
  onChange: (value: string) => void;
  orientation?: "vertical" | "horizontal";
}

/** The ref points to the first radio, so a form can focus it. */
export const RadioGroup = forwardRef<HTMLInputElement, RadioGroupProps>(
  (
    {
      name,
      options,
      value,
      onChange,
      orientation = "vertical",
      className,
      ...props
    },
    ref
  ) => (
    <div
      role="radiogroup"
      data-slot="radio-group"
      className={cn(
        "flex",
        orientation === "vertical" ? "flex-col gap-3" : "flex-wrap gap-6",
        className
      )}
      {...props}
    >
      {options.map((option, index) => (
        <label
          key={option.value}
          className="flex cursor-pointer items-start gap-2 text-sm text-foreground has-disabled:cursor-not-allowed has-disabled:opacity-50"
        >
          <input
            ref={index === 0 ? ref : undefined}
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            disabled={option.disabled}
            onChange={() => onChange(option.value)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
          <span>
            {option.label}
            {option.description && (
              <span className="block text-xs text-muted-foreground">
                {option.description}
              </span>
            )}
          </span>
        </label>
      ))}
    </div>
  )
);

RadioGroup.displayName = "RadioGroup";
