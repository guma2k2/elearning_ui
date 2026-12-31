"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { CurrentSite } from "@/lib/siteOrigin";

const SiteContext = createContext<CurrentSite | null>(null);

interface SiteProviderProps {
  value: CurrentSite;
  children: ReactNode;
}

export function SiteProvider({ value, children }: SiteProviderProps) {
  return <SiteContext value={value}>{children}</SiteContext>;
}

/** The site that the browser opened, and the addresses for links to the others. */
export function useSite(): CurrentSite {
  const value = useContext(SiteContext);
  if (!value) {
    throw new Error("useSite needs a SiteProvider.");
  }
  return value;
}
