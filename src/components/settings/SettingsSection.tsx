import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { SubmitButton } from "@/components/SubmitButton";
import { FieldError } from "@/components/ui/Field";

interface SettingsSectionProps {
  title: string;
  text: string;
  isOpen: boolean;
  children: ReactNode;
}

export function SettingsSection({
  title,
  text,
  isOpen,
  children,
}: SettingsSectionProps) {
  return (
    <section aria-label={title} hidden={!isOpen} className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-muted-foreground">{text}</p>
      </div>
      <div className="rounded-xl border bg-card p-6 shadow-sm">{children}</div>
    </section>
  );
}

export function SavedText({ children }: { children: ReactNode }) {
  return (
    <p
      role="status"
      className="flex items-center gap-2 text-success-subtle-foreground"
    >
      <Check className="h-4 w-4 shrink-0" aria-hidden />
      {children}
    </p>
  );
}

interface SettingsFooterProps {
  submitLabel: string;
  isPending: boolean;
  disabled?: boolean;
  /** Leaves only the error. */
  isHidden?: boolean;
  error?: string;
  /** Shown next to the button after saving. */
  savedText?: string;
  children?: ReactNode;
}

export function SettingsFooter({
  submitLabel,
  isPending,
  disabled,
  isHidden = false,
  error,
  savedText,
  children,
}: SettingsFooterProps) {
  return (
    <div className="space-y-3">
      {error && <FieldError>{error}</FieldError>}
      {!isHidden && (
        <div className="flex flex-wrap items-center gap-3">
          <SubmitButton isPending={isPending} disabled={disabled}>
            {submitLabel}
          </SubmitButton>
          {children}
          {savedText && <SavedText>{savedText}</SavedText>}
        </div>
      )}
    </div>
  );
}
