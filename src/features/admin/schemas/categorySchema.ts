import { z } from "zod";
import type { Messages } from "@/i18n/en";

export function createCategorySchema({ admin }: Messages) {
  return z.object({
    name: z.string().trim().min(1, admin.categories.nameRequired).max(40),
    /** Empty for the top level. */
    parentId: z.string(),
    description: z.string().trim().max(255),
    isPublish: z.boolean(),
  });
}

export type CategoryFormValues = z.infer<
  ReturnType<typeof createCategorySchema>
>;
