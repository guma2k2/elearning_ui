import { Client } from "@stomp/stompjs";
import { z } from "zod";
import { getServerEnv } from "@/lib/env";
import { API_ERROR_CODES } from "@/types/api";

const CHANNEL = "/user/queue/notifications";
const CONNECTION_TIMEOUT_MS = 10_000;
/** Shorter than the usual timeout of a proxy, which would close a quiet stream. */
const PING_INTERVAL_MS = 20_000;

const REFUSED_CODES: readonly (string | undefined)[] = [
  API_ERROR_CODES.UNAUTHENTICATED,
  API_ERROR_CODES.INVALID_TOKEN,
];

const messageSchema = z.object({ type: z.string().regex(/^[A-Z_]+$/) });

function getSocketUrl(): string {
  const url = new URL("/ws", getServerEnv().BACKEND_URL);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  return url.href;
}

/**
 * Connects to the API as the owner of the token. The answer is a stream of server-sent
 * events with only the type of each new notification, or null when the API refuses the
 * token. It ends together with the connection, and the page then asks for a new one.
 */
export function openNotificationStream(
  token: string,
  signal: AbortSignal
): Promise<ReadableStream<Uint8Array> | null> {
  return new Promise((resolve, reject) => {
    const encoder = new TextEncoder();
    let controller: ReadableStreamDefaultController<Uint8Array> | null = null;
    let pingTimer: ReturnType<typeof setInterval> | undefined;

    const send = (text: string) => controller?.enqueue(encoder.encode(text));

    const client = new Client({
      brokerURL: getSocketUrl(),
      connectHeaders: { Authorization: `Bearer ${token}` },
      connectionTimeout: CONNECTION_TIMEOUT_MS,
      // The page decides when to try again.
      reconnectDelay: 0,
      onConnect: () => {
        client.subscribe(CHANNEL, ({ body }) => {
          const message = messageSchema.safeParse(JSON.parse(body));
          if (message.success) send(`data: ${message.data.type}\n\n`);
        });
        const stream = new ReadableStream<Uint8Array>({
          start: (streamController) => {
            controller = streamController;
          },
          cancel: () => {
            controller = null;
            close();
          },
        });
        // Also tells the browser at once that the stream is open.
        send(": ping\n\n");
        pingTimer = setInterval(() => send(": ping\n\n"), PING_INTERVAL_MS);
        resolve(stream);
      },
      onStompError: ({ headers }) => {
        if (REFUSED_CODES.includes(headers.message)) resolve(null);
      },
      onWebSocketClose: () => {
        clearInterval(pingTimer);
        signal.removeEventListener("abort", close);
        controller?.close();
        controller = null;
        // Without effect once the promise is settled.
        reject(new Error("The API closed the connection for notifications."));
      },
    });

    function close() {
      void client.deactivate();
    }

    signal.addEventListener("abort", close);
    client.activate();
  });
}
