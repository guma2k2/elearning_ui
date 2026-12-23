import { NextResponse } from "next/server";
import { z } from "zod";
import { API_ERROR_CODES, type ApiError } from "@/types/api";

const envelopeSchema = z.object({
  status: z.string().regex(/^\d{3}$/),
  message: z.string(),
  data: z.unknown(),
});

export type BackendResult =
  | { ok: true; status: number; data: unknown }
  | { ok: false; status: number; error: ApiError };

function mapKeys(value: unknown, renameKey: (key: string) => string): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => mapKeys(item, renameKey));
  }
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        renameKey(key),
        mapKeys(item, renameKey),
      ])
    );
  }
  return value;
}

function toCamelCase(value: unknown): unknown {
  return mapKeys(value, (key) =>
    key.replace(/_([a-z0-9])/g, (_match, char: string) => char.toUpperCase())
  );
}

export function toSnakeCase(value: unknown): unknown {
  return mapKeys(value, (key) =>
    key.replace(/[A-Z]/g, (char) => `_${char.toLowerCase()}`)
  );
}

export function isJsonContentType(contentType: string | null): boolean {
  return contentType?.includes("application/json") ?? false;
}

// The backend always answers HTTP 200 and puts the real status in the body.
export async function readBackendResponse(
  upstream: Response
): Promise<BackendResult> {
  const payload: unknown = isJsonContentType(
    upstream.headers.get("content-type")
  )
    ? await upstream.json()
    : null;
  const envelope = envelopeSchema.safeParse(payload);
  if (!envelope.success) {
    return {
      ok: false,
      status: 502,
      error: {
        code: API_ERROR_CODES.INTERNAL_ERROR,
        message: "Unexpected response from the backend.",
      },
    };
  }

  const { message, data } = envelope.data;
  const status = Number(envelope.data.status);
  if (status >= 200 && status < 300) {
    return { ok: true, status, data: toCamelCase(data) };
  }
  return { ok: false, status, error: { code: String(data), message } };
}

export function toClientResponse(result: BackendResult): NextResponse {
  if (!result.ok) {
    return NextResponse.json(result.error, { status: result.status });
  }
  if (result.status === 204) {
    return new NextResponse(null, { status: 204 });
  }
  return NextResponse.json(result.data, { status: result.status });
}
