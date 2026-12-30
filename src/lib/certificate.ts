import { cookies, headers } from "next/headers";
import { readBackendResponse } from "@/lib/backendResponse";
import { getClientHeaders } from "@/lib/clientHeaders";
import { getServerEnv } from "@/lib/env";
import { API_ERROR_CODES } from "@/types/api";
import { certificateSchema, type Certificate } from "@/utils/certificateSchema";
import { CERTIFICATE_CODE_PATTERN } from "@/utils/constants";

export type CertificateResult =
  | { status: "found"; certificate: Certificate }
  | { status: "notFound" }
  | { status: "failed" };

/**
 * Asks the API without the token of the visitor. Everyone can see a certificate,
 * but the API refuses every request with an old token.
 */
export async function getCertificate(code: string): Promise<CertificateResult> {
  if (!CERTIFICATE_CODE_PATTERN.test(code)) {
    return { status: "notFound" };
  }

  const clientHeaders = getClientHeaders({
    headers: await headers(),
    cookies: await cookies(),
  });
  try {
    const { BACKEND_URL } = getServerEnv();
    const result = await readBackendResponse(
      await fetch(`${BACKEND_URL}/certificates/${code}`, {
        headers: clientHeaders,
        cache: "no-store",
      })
    );
    if (result.ok) {
      return {
        status: "found",
        certificate: certificateSchema.parse(result.data),
      };
    }
    return {
      status:
        result.error.code === API_ERROR_CODES.CERTIFICATE_NOT_FOUND
          ? "notFound"
          : "failed",
    };
  } catch (error) {
    console.error("Unable to load a certificate.", error);
    return { status: "failed" };
  }
}
