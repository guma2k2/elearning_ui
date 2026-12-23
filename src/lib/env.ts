import { z } from "zod";

const serverEnvSchema = z.object({
  BACKEND_URL: z.url(),
});

export function getServerEnv() {
  return serverEnvSchema.parse({
    BACKEND_URL: process.env.BACKEND_URL,
  });
}
