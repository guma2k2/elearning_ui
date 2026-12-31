"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUnsavedStore } from "@/store/unsavedStore";

type GuardedLinkProps = Omit<
  ComponentProps<typeof Link>,
  "href" | "onNavigate"
> & {
  href: string;
  /** Runs just before the page changes, and not when the user stays. */
  onLeave?: () => void;
};

/**
 * Asks before it leaves a page with unsaved changes. Next.js leaves links to another
 * site to the browser, which then asks in its own dialog (see LeaveGuard).
 */
export function GuardedLink({ href, onLeave, ...props }: GuardedLinkProps) {
  const router = useRouter();
  const requestLeave = useUnsavedStore((state) => state.requestLeave);
  const discardUnsaved = useUnsavedStore((state) => state.discardUnsaved);

  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        event.preventDefault();
        requestLeave(() => {
          discardUnsaved();
          onLeave?.();
          router.push(href);
        });
      }}
    />
  );
}
