import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuthToken } from "@/lib/authCookies";
import {
  readBackendResponse,
  toClientResponse,
  toSnakeCase,
} from "@/lib/backendResponse";
import { getClientHeaders } from "@/lib/clientHeaders";
import { getServerEnv } from "@/lib/env";
import { API_ERROR_CODES } from "@/types/api";

const IMAGE_TIMEOUT_MS = 10_000;

// Without SVG, which could run scripts when it is opened from this website.
const IMAGE_TYPES: readonly string[] = ["image/png", "image/jpeg", "image/webp"];

const qrSchema = z.object({ qrUrl: z.url() });

async function loadImage(url: string): Promise<Response | null> {
  try {
    const image = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(IMAGE_TIMEOUT_MS),
    });
    return image.ok ? image : null;
  } catch {
    return null;
  }
}

/**
 * The QR image of an order. The image service doesn't let other websites read
 * its images, so the browser could show this one but not save it.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json(
      { code: API_ERROR_CODES.UNAUTHENTICATED, message: "Please sign in." },
      { status: 401 }
    );
  }

  const { orderId } = await params;
  const { BACKEND_URL } = getServerEnv();
  const result = await readBackendResponse(
    await fetch(`${BACKEND_URL}/payments/sepay`, {
      method: "POST",
      headers: {
        ...getClientHeaders(request),
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(toSnakeCase({ orderId })),
      cache: "no-store",
    })
  );
  if (!result.ok) {
    return toClientResponse(result);
  }

  const image = await loadImage(qrSchema.parse(result.data).qrUrl);
  const type = image?.headers.get("content-type")?.split(";")[0] ?? "";
  if (!image || !IMAGE_TYPES.includes(type)) {
    return NextResponse.json(
      {
        code: API_ERROR_CODES.INTERNAL_ERROR,
        message: "The QR image could not be loaded.",
      },
      { status: 502 }
    );
  }

  return new NextResponse(image.body, {
    headers: {
      "Content-Type": type,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
