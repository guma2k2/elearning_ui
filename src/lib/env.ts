import { z } from "zod";

const serverEnvSchema = z.object({
  BACKEND_URL: z.url(),
});

const publicEnvSchema = z.object({
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: z.string().default(""),
  NEXT_PUBLIC_GOOGLE_REDIRECT_URI: z
    .string()
    .default("http://localhost:3000/authenticate"),
  NEXT_PUBLIC_GOOGLE_AUTH_URI: z
    .string()
    .default("https://accounts.google.com/o/oauth2/auth"),
  NEXT_PUBLIC_WS_URL: z.string().default("ws://localhost:8080/ws"),
});

export function getServerEnv() {
  return serverEnvSchema.parse({
    BACKEND_URL: process.env.BACKEND_URL,
  });
}

export const publicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
  NEXT_PUBLIC_GOOGLE_REDIRECT_URI: process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI,
  NEXT_PUBLIC_GOOGLE_AUTH_URI: process.env.NEXT_PUBLIC_GOOGLE_AUTH_URI,
  NEXT_PUBLIC_WS_URL: process.env.NEXT_PUBLIC_WS_URL,
});
