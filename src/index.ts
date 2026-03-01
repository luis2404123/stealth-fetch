import { generateFingerprint } from './fingerprint';
import { buildHeaders, toHeaders, extractHeaders } from './headers';
import type {
  BrowserType,
  Fingerprint,
  StealthFetchConfig,
  StealthFetchFunction,
  StealthFetchOptions,
} from './types';

// ---------------------------------------------------------------------------
// Re-exports
// ---------------------------------------------------------------------------

export type {
  BrowserType,
  OSType,
  HeaderEntry,
  BrowserProfile,
  HeaderProfile,
  Fingerprint,
  StealthOptions,
  StealthFetchOptions,
  StealthFetchConfig,
  StealthFetchFunction,
} from './types';

export { generateFingerprint } from './fingerprint';
export { getRandomProfile, BROWSER_TYPES } from './profiles';
export { buildHeaders, toHeaders, extractHeaders } from './headers';

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Separate stealth-specific options from standard fetch RequestInit options.
 */
function separateOptions(options?: StealthFetchOptions): {
  fetchInit: RequestInit;
  stealthOpts: {
    browser?: BrowserType;
    os?: import('./types').OSType;
    session?: boolean;
  };
} {
  if (!options) {
    return { fetchInit: {}, stealthOpts: {} };
  }

  const { browser, os, session, ...fetchInit } = options;
  return {
    fetchInit,
    stealthOpts: { browser, os, session },
  };
}

/**
 * Core execution engine for stealth fetch requests.
 *
 * Applies browser fingerprinting, builds realistic headers in the correct
 * browser-specific order, and delegates to the native fetch.
 */
async function executeStealthFetch(
  input: string | URL | Request,
  options?: StealthFetchOptions,
  sessionFingerprint?: Fingerprint,
  configDefaults?: StealthFetchConfig
): Promise<Response> {
  const { fetchInit, stealthOpts } = separateOptions(options);

  // Determine browser and OS preference (per-request > config > random)
  const browser = stealthOpts.browser ?? configDefaults?.browser;
  const os = stealthOpts.os ?? configDefaults?.os;

  // Generate or reuse fingerprint
  const fingerprint = sessionFingerprint ?? generateFingerprint(browser, os);

  // Parse URL
  const url = input instanceof Request
    ? new URL(input.url)
    : new URL(input.toString());

  // Determine HTTP method
  const method = (
    fetchInit.method ?? (input instanceof Request ? input.method : 'GET')
  ).toUpperCase();

  // Extract user-provided headers
  const userHeaders = extractHeaders(fetchInit.headers);

  // Merge config default headers (lower priority than per-request headers)
  if (configDefaults?.defaultHeaders) {
    for (const [key, value] of Object.entries(configDefaults.defaultHeaders)) {
      if (!(key in userHeaders)) {
        userHeaders[key] = value;
      }
    }
  }

  // Build stealth headers in the correct browser-specific order
  const headerProfile = buildHeaders(fingerprint, url, userHeaders, method);
  const headers = toHeaders(headerProfile);

  // Build final fetch init
  const finalInit: RequestInit = {
    ...fetchInit,
    method,
    headers,
  };

  return globalThis.fetch(
    input instanceof Request ? input.url : input,
    finalInit
  );
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Zero-config stealth fetch. Drop-in replacement for the native `fetch()` API.
 *
 * Automatically generates realistic browser headers with proper ordering,
 * making your requests look like real browser traffic.
 *
 * @example
 * ```typescript
 * import { stealthFetch } from 'stealth-fetch'
 *
 * // Use exactly like native fetch - that's it
 * const response = await stealthFetch('https://example.com')
 * const data = await response.json()
 *
 * // With options
 * const response = await stealthFetch('https://api.example.com/data', {
 *   browser: 'chrome',
 *   method: 'POST',
 *   body: JSON.stringify({ key: 'value' }),
 * })
 * ```
 *
 * @param input - URL string, URL object, or Request object
 * @param options - Standard fetch options plus stealth-specific options
 * @returns Promise resolving to the Response
 */
export async function stealthFetch(
  input: string | URL | Request,
  options?: StealthFetchOptions
): Promise<Response> {
  return executeStealthFetch(input, options);
}

/**
 * Create a configured stealth fetch instance with default options.
 *
 * Useful when you want to reuse the same configuration (browser, session
 * fingerprint) across multiple requests.
 *
 * @example
 * ```typescript
 * import { createStealthFetch } from 'stealth-fetch'
 *
 * const fetch = createStealthFetch({
 *   browser: 'chrome',
 *   session: true,
 * })
 *
 * // All requests use the same Chrome fingerprint
 * const res1 = await fetch('https://example.com/page1')
 * const res2 = await fetch('https://example.com/page2')
 * ```
 *
 * @param config - Default configuration for all requests
 * @returns A configured fetch function with stealth headers
 */
export function createStealthFetch(config: StealthFetchConfig = {}): StealthFetchFunction {
  // If session mode, generate one fingerprint and reuse it for all requests
  const sessionFingerprint = config.session
    ? generateFingerprint(config.browser, config.os)
    : undefined;

  return (input: string | URL | Request, options?: StealthFetchOptions) => {
    // Per-request session=true with no config session creates a one-off sticky session
    const perRequestSession = options?.session && !sessionFingerprint
      ? generateFingerprint(options.browser ?? config.browser, options.os ?? config.os)
      : sessionFingerprint;

    return executeStealthFetch(input, options, perRequestSession, config);
  };
}

// Default export for convenience
export default stealthFetch;
