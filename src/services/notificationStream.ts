import axios from "axios";
import { bffClient } from "@/services/axiosClient";

const FIRST_DELAY_MS = 1_000;
const MAX_DELAY_MS = 30_000;
const DATA_PREFIX = "data: ";

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function readTypes(
  stream: ReadableStream<Uint8Array>,
  onType: (type: string) => void
): Promise<void> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let rest = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    const lines = (rest + decoder.decode(value, { stream: true })).split("\n");
    rest = lines.pop() ?? "";
    lines
      .filter((line) => line.startsWith(DATA_PREFIX))
      .forEach((line) => onType(line.slice(DATA_PREFIX.length)));
  }
}

interface NotificationListener {
  /** Also after every interruption. What was sent meanwhile is not repeated. */
  onConnected: () => void;
  onType: (type: string) => void;
}

/** Listens until the signal, or until the sign-in has ended. */
export async function listenToNotifications(
  { onConnected, onType }: NotificationListener,
  signal: AbortSignal
): Promise<void> {
  let delay = FIRST_DELAY_MS;
  while (!signal.aborted) {
    const startedAt = Date.now();
    try {
      // Unlike EventSource, this tells an ended sign-in apart from an API that is down.
      const { data } = await bffClient.get<ReadableStream<Uint8Array>>(
        "/notifications/stream",
        { adapter: "fetch", responseType: "stream", signal }
      );
      onConnected();
      await readTypes(data, onType);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) return;
    }
    if (signal.aborted) return;
    if (Date.now() - startedAt > MAX_DELAY_MS) delay = FIRST_DELAY_MS;
    // Random, so that not all pages come back at the same moment after a restart.
    await wait(delay * (0.5 + Math.random() / 2));
    delay = Math.min(delay * 2, MAX_DELAY_MS);
  }
}
