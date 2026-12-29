interface Device {
  browser: string;
  /** Undefined if only the browser is known. */
  system?: string;
}

// Most browsers also name others: Edge, Opera and Samsung Internet contain "Chrome",
// and all of them contain "Safari". So the order matters.
const BROWSERS: readonly [RegExp, string][] = [
  [/\bEdg(e|A|iOS)?\//, "Edge"],
  [/\b(OPR|OPiOS|OPT)\//, "Opera"],
  [/\bSamsungBrowser\//, "Samsung Internet"],
  [/\b(Firefox|FxiOS)\//, "Firefox"],
  [/\b(Chrome|CriOS)\//, "Chrome"],
  [/\bVersion\/.*\bSafari\//, "Safari"],
];

// iPhones also contain "Mac OS X", and Android also contains "Linux".
const SYSTEMS: readonly [RegExp, string][] = [
  [/\biPhone\b/, "iPhone"],
  [/\biPad\b/, "iPad"],
  [/\bAndroid\b/, "Android"],
  [/\bWindows\b/, "Windows"],
  [/\bMacintosh\b/, "macOS"],
  [/\bCrOS\b/, "ChromeOS"],
  [/\bLinux\b/, "Linux"],
];

function findName(names: readonly [RegExp, string][], userAgent: string) {
  return names.find(([pattern]) => pattern.test(userAgent))?.[1];
}

/** Null for a browser that is not known. */
export function parseUserAgent(userAgent: string | null): Device | null {
  if (!userAgent) return null;
  const browser = findName(BROWSERS, userAgent);
  return browser ? { browser, system: findName(SYSTEMS, userAgent) } : null;
}
