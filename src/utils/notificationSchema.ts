import { z } from "zod";

const baseFields = {
  id: z.number(),
  read: z.boolean(),
  createdAt: z.string(),
};

const postSchema = z.object({
  courseId: z.number(),
  courseSlug: z.string(),
  questionId: z.number(),
  questionTitle: z.string(),
  actorName: z.string().nullable(),
});

/** The API may send types that this website doesn't know yet. They fail here. */
export const notificationSchema = z.discriminatedUnion("type", [
  z.object({
    ...baseFields,
    type: z.literal("PURCHASE_COMPLETED"),
    data: z.object({
      courses: z.array(z.object({ title: z.string() })).min(1),
    }),
  }),
  z.object({
    ...baseFields,
    type: z.literal("NEW_QUESTION"),
    data: postSchema,
  }),
  z.object({
    ...baseFields,
    type: z.literal("NEW_ANSWER"),
    data: postSchema,
  }),
  z.object({
    ...baseFields,
    type: z.literal("COURSE_REVIEWED"),
    data: z.object({
      courseId: z.number(),
      courseTitle: z.string(),
      result: z.enum(["APPROVED", "REFUSED", "TAKEN_DOWN"]),
      reason: z.string().nullable(),
    }),
  }),
  z.object({
    ...baseFields,
    type: z.literal("PAYMENT_ACTION_REQUIRED"),
    data: z.object({
      kind: z.enum(["REFUND", "REVIEW", "TRANSACTION"]),
      amount: z.number(),
    }),
  }),
]);

export type Notification = z.infer<typeof notificationSchema>;
