import { z } from "zod";

const serverEnvSchema = z.object({
  BACKEND_URL: z.url(),
  // The header in which the reverse proxy puts the browser's address. The proxy must
  // set it or append to it on every request, or browsers could send a false address.
  CLIENT_IP_HEADER: z.string().optional(),
});

export function getServerEnv() {
  return serverEnvSchema.parse({
    BACKEND_URL: process.env.BACKEND_URL,
    CLIENT_IP_HEADER: process.env.CLIENT_IP_HEADER,
  });
}
