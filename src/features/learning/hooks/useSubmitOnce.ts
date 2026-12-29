import { useEffect, useRef } from "react";

/** Ignores a second click that arrives before the button is disabled. */
export function useSubmitOnce(isPending: boolean) {
  const isSubmittedRef = useRef(false);

  useEffect(() => {
    if (!isPending) isSubmittedRef.current = false;
  }, [isPending]);

  return (submit: () => void) => {
    if (isSubmittedRef.current) return;
    isSubmittedRef.current = true;
    submit();
  };
}
