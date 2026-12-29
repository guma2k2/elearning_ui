"use client";

import {
  useImperativeHandle,
  useRef,
  forwardRef,
  type InputHTMLAttributes,
} from "react";
import { CalendarDays } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { useMessages } from "@/i18n/LanguageProvider";
import { cn } from "@/utils/cn";

export interface DateTimeInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  withTime?: boolean;
}

export const DateTimeInput = forwardRef<HTMLInputElement, DateTimeInputProps>(
  ({ withTime = false, className, disabled, ...props }, ref) => {
    const { common } = useMessages();
    const inputRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

    return (
      <div className="relative w-full">
        <Input
          ref={inputRef}
          type={withTime ? "datetime-local" : "date"}
          disabled={disabled}
          className={cn(
            "pr-10 [&::-webkit-calendar-picker-indicator]:hidden",
            className
          )}
          {...props}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.showPicker()}
          aria-label={common.openCalendar}
          className="absolute right-1 top-1 inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
        >
          <CalendarDays className="h-4 w-4" />
        </button>
      </div>
    );
  }
);

DateTimeInput.displayName = "DateTimeInput";
