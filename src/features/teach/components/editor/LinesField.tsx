import { useRef, useState } from "react";
import type { Control } from "react-hook-form";
import { Plus, X } from "lucide-react";
import { FormBase } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import {
  FieldDescription,
  FieldLegend,
  FieldSet,
} from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import {
  MAX_LINE_LENGTH,
  type GoalsFormValues,
} from "@/features/teach/schemas/teachSchemas";
import { useMessages } from "@/i18n/LanguageProvider";

interface LinesFieldProps {
  control: Control<GoalsFormValues>;
  name: keyof GoalsFormValues;
}

export function LinesField({ control, name }: LinesFieldProps) {
  const { editor } = useMessages();
  const { title, hint } = editor.goals[name];
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const [addedIndex, setAddedIndex] = useState<number | null>(null);

  return (
    <FormBase control={control} name={name}>
      {({ value: lines, onChange, onBlur }) => (
        <FieldSet className="gap-2">
          <FieldLegend className="mb-1 font-semibold">{title}</FieldLegend>
          <FieldDescription className="mb-1 text-sm">{hint}</FieldDescription>
          {lines.map((line, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                value={line}
                maxLength={MAX_LINE_LENGTH}
                aria-label={editor.line(title, index + 1)}
                autoFocus={index === addedIndex}
                onBlur={onBlur}
                onChange={(event) =>
                  onChange(lines.with(index, event.target.value))
                }
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0 text-muted-foreground"
                aria-label={editor.deleteLine(title, index + 1)}
                onClick={() => {
                  onChange(lines.toSpliced(index, 1));
                  addButtonRef.current?.focus();
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button
            ref={addButtonRef}
            type="button"
            variant="ghost"
            size="sm"
            className="-ml-3 self-start text-primary"
            onClick={() => {
              setAddedIndex(lines.length);
              onChange([...lines, ""]);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden />
            {editor.addLine}
          </Button>
        </FieldSet>
      )}
    </FormBase>
  );
}
