import { z } from "zod";

export const certificateSchema = z.object({
  code: z.string(),
  studentName: z.string(),
  courseTitle: z.string(),
  instructorName: z.string(),
  issuedAt: z.string(),
  revoked: z.boolean(),
});

export type Certificate = z.infer<typeof certificateSchema>;
