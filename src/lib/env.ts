import { z } from "zod";
import { SITES, type SiteAddresses } from "@/utils/constants";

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

const siteAddressSchema = z
  .string()
  .refine(
    (address) =>
      URL.canParse(address) && new URL(address).origin === address.toLowerCase(),
    { message: "Must be an address without a path, such as https://example.com" }
  );

const siteEnvSchema = z
  .object({
    UI_URL: siteAddressSchema,
    UI_INSTRUCTOR_URL: siteAddressSchema,
    UI_ADMIN_URL: siteAddressSchema,
  })
  .refine(
    (env) => {
      const hosts = Object.values(env).map((address) => new URL(address).host);
      return new Set(hosts).size === hosts.length;
    },
    { message: "UI_URL, UI_INSTRUCTOR_URL and UI_ADMIN_URL must be different" }
  )
  .transform((env) => ({
    [SITES.STUDENT]: env.UI_URL,
    [SITES.INSTRUCTOR]: env.UI_INSTRUCTOR_URL,
    [SITES.ADMIN]: env.UI_ADMIN_URL,
  }));

/** The addresses of the student, instructor and admin sites, as the API knows them. */
export function getSiteAddresses(): SiteAddresses {
  return siteEnvSchema.parse({
    UI_URL: process.env.UI_URL,
    UI_INSTRUCTOR_URL: process.env.UI_INSTRUCTOR_URL,
    UI_ADMIN_URL: process.env.UI_ADMIN_URL,
  });
}
