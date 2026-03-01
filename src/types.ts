/**
 * Supported browser types for header generation.
 */
export type BrowserType = 'chrome' | 'firefox' | 'safari' | 'edge';

/**
 * Operating system types used in fingerprint generation.
 */
export type OSType = 'windows' | 'macos' | 'linux';

/**
 * A single header entry as a key-value tuple, preserving insertion order.
 */
export type HeaderEntry = [string, string];

/**
 * A browser profile defines the exact headers and their ordering
 * for a specific browser type and version.
 *
 * Header order is the core anti-detection feature. Real browsers send
 * headers in a specific, consistent order. Chrome sends sec-ch-ua headers
 * early, Firefox puts User-Agent first, Safari puts Accept before
 * User-Agent. Detection systems fingerprint this ordering.
 */
export interface BrowserProfile {
  /** Browser name */
  browser: BrowserType;
  /** Browser major version */
  version: number;
  /** Operating system */
  os: OSType;
  /** Full User-Agent string */
  userAgent: string;
  /** All default headers as a key-value map */
  headers: Record<string, string>;
  /**
   * Ordered list of header keys defining the correct sequence for this browser.
   * This is the core anti-detection feature - each browser has a distinct header order.
   */
  headerOrder: string[];
}

/**
 * Resolved header profile ready to be applied to a request.
 */
export interface HeaderProfile {
  /** Ordered headers as key-value tuples */
  headers: HeaderEntry[];
  /** The browser profile used to generate these headers */
  profile: BrowserProfile;
}

/**
 * A fingerprint represents a consistent browser identity
 * that persists across multiple requests within a session.
 */
export interface Fingerprint {
  /** The full browser profile */
  profile: BrowserProfile;
  /** Accept-Language header value */
  acceptLanguage: string;
  /** When the fingerprint was generated */
  createdAt: number;
}

/**
 * Extra options beyond the standard fetch RequestInit.
 * These control stealth behavior.
 */
export interface StealthOptions {
  /**
   * Browser to emulate. If omitted, a random browser is chosen.
   * @default random
   */
  browser?: BrowserType;

  /**
   * Operating system to emulate. If omitted, a random OS is chosen
   * (weighted by real-world desktop market share).
   * @default random
   */
  os?: OSType;

  /**
   * When true, the same browser fingerprint is reused across all
   * requests made with this instance. When false (default), a new
   * fingerprint is generated per request.
   * @default false
   */
  session?: boolean;
}

/**
 * Combined fetch + stealth options. Extends the standard RequestInit
 * with stealth-specific settings.
 */
export interface StealthFetchOptions extends RequestInit, StealthOptions {}

/**
 * Configuration for creating a stealth fetch instance via createStealthFetch.
 */
export interface StealthFetchConfig extends StealthOptions {
  /**
   * Default headers to merge with generated stealth headers.
   * Stealth headers take priority unless explicitly overridden in per-request options.
   */
  defaultHeaders?: Record<string, string>;
}

/**
 * A configured stealth fetch function.
 */
export type StealthFetchFunction = (
  url: string | URL | Request,
  options?: StealthFetchOptions
) => Promise<Response>;
