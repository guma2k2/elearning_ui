import { z } from "zod";

export const chatMessageSchema = z.object({
  sender: z.string().trim().min(1, "Display name is required."),
  content: z.string().trim().min(1, "Message cannot be empty."),
});

export type ChatMessageFormValues = z.infer<typeof chatMessageSchema>;
