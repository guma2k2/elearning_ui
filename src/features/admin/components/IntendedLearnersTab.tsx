"use client";

import { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { useUpdateCourseMutation } from "@/features/admin/api/adminApi";
import type { AdminCourse } from "@/types/course";
import { DEFAULT_COURSE_LEVEL } from "@/utils/constants";

const MAX_LINE_LENGTH = 255;

interface ListEditorProps {
  title: string;
  items: string[];
  placeholder: string;
  onChange: (items: string[]) => void;
}

function ListEditor({ title, items, placeholder, onChange }: ListEditorProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">{title}</CardTitle>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onChange([...items, ""])}
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </Button>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {items.map((item, idx) => (
          <div key={idx} className="flex gap-2">
            <input
              type="text"
              value={item}
              placeholder={placeholder}
              maxLength={MAX_LINE_LENGTH}
              onChange={(event) =>
                onChange(
                  items.map((old, i) => (i === idx ? event.target.value : old))
                )
              }
              className="flex h-10 flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              aria-label="Remove item"
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function toLines(saved: string[] | undefined): string[] {
  return saved?.length ? saved : [""];
}

function withoutEmptyLines(lines: string[]): string[] {
  return lines.map((line) => line.trim()).filter(Boolean);
}

export function IntendedLearnersTab({
  course,
  readOnly,
}: {
  course: AdminCourse;
  readOnly: boolean;
}) {
  const updateMutation = useUpdateCourseMutation(course.id);
  const [objectives, setObjectives] = useState(toLines(course.objectives));
  const [requirements, setRequirements] = useState(
    toLines(course.requirements)
  );
  const [targetAudiences, setTargetAudiences] = useState(
    toLines(course.targetAudiences)
  );

  const handleSave = () => {
    updateMutation.mutate({
      payload: {
        title: course.title,
        headline: course.headline,
        description: course.description,
        level: course.level || DEFAULT_COURSE_LEVEL,
        categoryId: course.categoryId,
        price: course.price,
        free: course.free,
        objectives: withoutEmptyLines(objectives),
        requirements: withoutEmptyLines(requirements),
        targetAudiences: withoutEmptyLines(targetAudiences),
      },
    });
  };

  return (
    <fieldset disabled={readOnly} className="max-w-3xl space-y-5">
      <ListEditor
        title="What students will learn"
        items={objectives}
        placeholder="Example: Build full-stack Next.js apps"
        onChange={setObjectives}
      />
      <ListEditor
        title="Requirements"
        items={requirements}
        placeholder="Example: Basic JavaScript knowledge"
        onChange={setRequirements}
      />
      <ListEditor
        title="Who this course is for"
        items={targetAudiences}
        placeholder="Example: Frontend developers transitioning to Next.js"
        onChange={setTargetAudiences}
      />
      <Button
        type="button"
        onClick={handleSave}
        disabled={updateMutation.isPending}
      >
        {updateMutation.isPending && (
          <Loader2 className="h-4 w-4 animate-spin" />
        )}
        Save intended learners
      </Button>
    </fieldset>
  );
}
