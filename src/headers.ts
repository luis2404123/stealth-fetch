import type { Fingerprint, HeaderEntry, HeaderProfile } from './types';

/**
 * Build the final set of ordered headers for a request.
 *
 * This is the core anti-detection engine. It:
 *
 * 1. Starts with the browser profile's default headers
 * 2. Sets the Accept-Language from the fingerprint
 * 3. Sets the Host header from the target URL
 * 4. Adjusts Sec-Fetch headers for non-navigation requests (POST, PUT, etc.)
 * 5. Merges any user-provided headers (user headers win on conflict)
 * 6. Returns headers in the browser-specific order
 *
 * The returned HeaderProfile contains both the ordered header entries
 * and a reference to the browser profile, so callers can inspect what
 * was generated.
 *
 * @param fingerprint - The browser fingerprint to use
 * @param url - The target URL (used for the Host header)
 * @param userHeaders - Any headers the user explicitly provided
 * @param method - The HTTP method (affects Sec-Fetch headers for non-GET)
 * @returns An ordered HeaderProfile ready for the request
 */
export function buildHeaders(
  fingerprint: Fingerprint,
  url: URL,
  userHeaders: Record<string, string>,
  method: string
): HeaderProfile {
  const { profile, acceptLanguage } = fingerprint;

  // Start with the profile's base headers
  const merged: Record<string, string> = { ...profile.headers };

  // Set dynamic values
  merged['Host'] = url.host;
  merged['Accept-Language'] = acceptLanguage;

  // Adjust Sec-Fetch headers based on HTTP method.
  // Non-navigation methods (POST, PUT, PATCH, DELETE) use different
  // Sec-Fetch values than GET/HEAD navigation requests.
  if (method !== 'GET' && method !== 'HEAD') {
    merged['Sec-Fetch-Mode'] = 'cors';
    merged['Sec-Fetch-Dest'] = 'empty';
    merged['Sec-Fetch-Site'] = 'same-origin';

    // Remove navigation-only headers
    delete merged['Sec-Fetch-User'];
    delete merged['Upgrade-Insecure-Requests'];

    // For mutation methods, use a JSON-friendly Accept header
    if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
      merged['Accept'] = 'application/json, text/plain, */*';
    }
  }

  // Merge user headers on top (user headers always win)
  for (const [key, value] of Object.entries(userHeaders)) {
    merged[key] = value;
  }

  // Build ordered header entries following the browser's specific order.
  // This is what makes requests look authentic - each browser has a
  // distinct header sequence that detection systems fingerprint.
  const orderedEntries: HeaderEntry[] = [];
  const addedKeys = new Set<string>();

  // First pass: add headers in the profile's specified order
  for (const key of profile.headerOrder) {
    const value = merged[key];
    if (value !== undefined && value !== '') {
      orderedEntries.push([key, value]);
      addedKeys.add(key);
    }
  }

  // Second pass: add any remaining headers not in the order list
  // (e.g., user-provided custom headers like Content-Type, Authorization)
  for (const [key, value] of Object.entries(merged)) {
    if (!addedKeys.has(key) && value !== undefined && value !== '') {
      orderedEntries.push([key, value]);
    }
  }

  return {
    headers: orderedEntries,
    profile,
  };
}

/**
 * Convert a HeaderProfile's ordered entries into a standard Headers object.
 *
 * Note: The native Headers object does not guarantee insertion order in all
 * environments. For maximum stealth, use the raw header entries directly
 * where possible. However, Node.js 18+ and most modern runtimes do preserve
 * insertion order for the Headers object.
 */
export function toHeaders(profile: HeaderProfile): Headers {
  const headers = new Headers();
  for (const [key, value] of profile.headers) {
    headers.set(key, value);
  }
  return headers;
}

/**
 * Extract user-provided headers from a fetch RequestInit into a plain object.
 * Handles Headers objects, plain objects, and [key, value] arrays.
 */
export function extractHeaders(init?: HeadersInit | Record<string, string>): Record<string, string> {
  const result: Record<string, string> = {};
  if (!init) return result;

  if (init instanceof Headers) {
    init.forEach((value, key) => {
      result[key] = value;
    });
  } else if (Array.isArray(init)) {
    for (const [key, value] of init) {
      result[key] = value;
    }
  } else {
    Object.assign(result, init);
  }

  return result;
}
