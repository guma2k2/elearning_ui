import { useId, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormTextarea } from "@/components/Form";
import { SubmitButton } from "@/components/SubmitButton";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FieldLabel } from "@/components/ui/Field";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";

// Without texts, because the button stays off until the form is valid.
function createPostSchema(maxLength: number) {
  return z.object({ content: z.string().trim().min(1).max(maxLength) });
}

type PostFormValues = z.infer<ReturnType<typeof createPostSchema>>;

interface PostFormProps {
  label: ReactNode;
  placeholder?: string;
  submitLabel: string;
  maxLength: number;
  defaultContent?: string;
  isPending: boolean;
  error: Error | null;
  /** `reset` empties the field. Call it once the text is saved. */
  onSubmit: (content: string, reset: () => void) => void;
  /** Left out when the form is always open. */
  onCancel?: () => void;
  onContentInput?: (content: string) => void;
}

/** One text of a note or a reply. The text stays after an error. */
export function PostForm({
  label,
  placeholder,
  submitLabel,
  maxLength,
  defaultContent = "",
  isPending,
  error,
  onSubmit,
  onCancel,
  onContentInput,
}: PostFormProps) {
  const { apiErrors, common } = useMessages();
  const submitOnce = useSubmitOnce(isPending);
  // Several of these forms can be open, so the name is no unique id.
  const id = useId();
  const {
    control,
    handleSubmit,
    reset,
    formState: { isValid },
  } = useForm<PostFormValues>({
    resolver: zodResolver(createPostSchema(maxLength)),
    defaultValues: { content: defaultContent },
  });

  return (
    <form
      onSubmit={handleSubmit(({ content }) =>
        submitOnce(() => onSubmit(content, reset))
      )}
      noValidate
      className="space-y-2 text-sm"
    >
      <FieldLabel htmlFor={id} className="tabular-nums">
        {label}
      </FieldLabel>
      <FormTextarea
        control={control}
        name="content"
        id={id}
        rows={3}
        maxLength={maxLength}
        placeholder={placeholder}
        autoFocus={onCancel !== undefined}
        onInput={(event) => onContentInput?.(event.currentTarget.value)}
      />
      {error && (
        <Alert
          variant="destructive"
          title={getApiErrorMessage(error, common.saveFailed, apiErrors)}
        />
      )}
      <div className="flex flex-wrap justify-end gap-2">
        {onCancel && (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={onCancel}
            disabled={isPending}
          >
            {common.cancel}
          </Button>
        )}
        <SubmitButton isPending={isPending} disabled={!isValid}>
          {submitLabel}
        </SubmitButton>
      </div>
    </form>
  );
}
