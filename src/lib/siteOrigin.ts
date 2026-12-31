import { getSiteAddresses } from "@/lib/env";
import { SITES, type Site, type SiteAddresses } from "@/utils/constants";

type HostHeaders = Pick<Headers, "get">;

function findSite(
  headers: HostHeaders,
  addresses: SiteAddresses
): Site | undefined {
  // Next.js builds request.url from the server's own host name, not from the browser's.
  const host = headers.get("host")?.toLowerCase();
  return Object.values(SITES).find(
    (site) => new URL(addresses[site]).host === host
  );
}

/**
 * Tells the API on which site someone signs in. Each site accepts only its own kind
 * of account. At an unknown address nothing is sent, and the API refuses the sign-in.
 */
export function getSiteHeaders({
  headers,
}: {
  headers: HostHeaders;
}): Record<string, string> {
  const addresses = getSiteAddresses();
  const site = findSite(headers, addresses);
  return site ? { "X-Site-Origin": addresses[site] } : {};
}

export interface CurrentSite {
  site: Site;
  addresses: SiteAddresses;
}

/** Decides which pages to show. An unknown address shows those of the student site. */
export function getCurrentSite(headers: HostHeaders): CurrentSite {
  const addresses = getSiteAddresses();
  return { site: findSite(headers, addresses) ?? SITES.STUDENT, addresses };
}
