import { NextResponse, type NextRequest } from "next/server";
import { getAuthToken } from "@/lib/authCookies";
import {
  isJsonContentType,
  readBackendResponse,
  toClientResponse,
  toSnakeCase,
} from "@/lib/backendResponse";
import { getClientHeaders } from "@/lib/clientHeaders";
import { getServerEnv } from "@/lib/env";
import { getSiteHeaders } from "@/lib/siteOrigin";

const PROXY_PREFIX = "/api/proxy";
const REGISTER_PATH = "/auth/register";

async function readRequestBody(
  request: NextRequest
): Promise<BodyInit | undefined> {
  if (request.method === "GET" || request.method === "HEAD") {
    return undefined;
  }
  if (isJsonContentType(request.headers.get("content-type"))) {
    const text = await request.text();
    return text ? JSON.stringify(toSnakeCase(JSON.parse(text))) : undefined;
  }
  const buffer = await request.arrayBuffer();
  return buffer.byteLength > 0 ? buffer : undefined;
}

async function forwardRequest(request: NextRequest): Promise<Response> {
  const { BACKEND_URL } = getServerEnv();
  const { pathname, search } = request.nextUrl;
  const path = pathname.slice(PROXY_PREFIX.length);
  const targetUrl = `${BACKEND_URL}${path}${search}`;

  const headers = new Headers({
    ...getClientHeaders(request),
    ...(path === REGISTER_PATH && getSiteHeaders(request)),
  });
  const contentType = request.headers.get("content-type");
  if (contentType) {
    headers.set("content-type", contentType);
  }
  const accept = request.headers.get("accept");
  if (accept) {
    headers.set("accept", accept);
  }

  const token = await getAuthToken();
  if (token) {
    headers.set("authorization", `Bearer ${token}`);
  }

  let body: BodyInit | undefined;
  try {
    body = await readRequestBody(request);
  } catch {
    return NextResponse.json(
      { code: "bad_request", message: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const upstream = await fetch(targetUrl, {
    method: request.method,
    headers,
    body,
    cache: "no-store",
  });

  const upstreamContentType = upstream.headers.get("content-type");
  if (upstreamContentType && !isJsonContentType(upstreamContentType)) {
    return new NextResponse(upstream.body, {
      status: upstream.status,
      headers: { "content-type": upstreamContentType },
    });
  }

  return toClientResponse(await readBackendResponse(upstream));
}

export {
  forwardRequest as GET,
  forwardRequest as POST,
  forwardRequest as PUT,
  forwardRequest as PATCH,
  forwardRequest as DELETE,
};
