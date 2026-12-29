import { NextResponse, type NextRequest } from "next/server";
import { getAuthToken } from "@/lib/authCookies";
import { openNotificationStream } from "@/lib/notificationSocket";
import { API_ERROR_CODES } from "@/types/api";

/** Tells the page about new notifications, so that it never needs the token. */
export async function GET(request: NextRequest) {
  const token = await getAuthToken();
  let stream: ReadableStream<Uint8Array> | null = null;
  try {
    if (token) stream = await openNotificationStream(token, request.signal);
  } catch {
    return NextResponse.json(
      {
        code: API_ERROR_CODES.INTERNAL_ERROR,
        message: "Live notifications are not available.",
      },
      { status: 502 }
    );
  }
  if (!stream) {
    return NextResponse.json(
      { code: API_ERROR_CODES.UNAUTHENTICATED, message: "Please sign in." },
      { status: 401 }
    );
  }

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      // Compressing would hold back the messages, and so would the buffer of nginx.
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
