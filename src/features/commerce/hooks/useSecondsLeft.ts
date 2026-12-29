import { useEffect, useState } from "react";

/** Counts down to a time of the device's clock. Never less than 0. */
export function useSecondsLeft(endsAt: number | undefined): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (endsAt === undefined) return;
    const timer = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= endsAt) clearInterval(timer);
    }, 1_000);
    return () => clearInterval(timer);
  }, [endsAt]);

  return endsAt === undefined
    ? 0
    : Math.max(0, Math.ceil((endsAt - now) / 1_000));
}
