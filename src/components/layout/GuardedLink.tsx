"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUnsavedStore } from "@/store/unsavedStore";

type GuardedLinkProps = Omit<
  ComponentProps<typeof Link>,
  "href" | "onNavigate"
> & { href: string };

/** Asks before it leaves a page with unsaved changes. */
export function GuardedLink({ href, ...props }: GuardedLinkProps) {
  const router = useRouter();
  const requestLeave = useUnsavedStore((state) => state.requestLeave);

  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        event.preventDefault();
        requestLeave(() => router.push(href));
      }}
    />
  );
}
