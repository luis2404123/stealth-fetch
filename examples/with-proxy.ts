/**
 * Using stealth-fetch with a proxy.
 *
 * stealth-fetch itself is just a header engine. For proxy support, pair it
 * with undici's ProxyAgent or any HTTP proxy library. stealth-fetch provides
 * the realistic headers; you provide the transport.
 *
 * Run: npx tsx examples/with-proxy.ts
 */
import { createStealthFetch, generateFingerprint, buildHeaders, toHeaders, extractHeaders } from 'stealth-fetch';

// ---------------------------------------------------------------------------
// Option A: Use stealth-fetch headers with undici ProxyAgent
// ---------------------------------------------------------------------------
async function withUndiciProxy() {
  // Requires: npm install undici
  const { ProxyAgent, fetch: undiciFetch } = await import('undici');

  const dispatcher = new ProxyAgent('http://user:pass@proxy.example.com:8080');

  // Generate a stealth fingerprint
  const fingerprint = generateFingerprint('chrome');

  // Build headers the same way stealthFetch does internally
  const url = new URL('https://httpbin.org/ip');
  const headerProfile = buildHeaders(fingerprint, url, {}, 'GET');
  const headers = toHeaders(headerProfile);

  const response = await undiciFetch('https://httpbin.org/ip', {
    dispatcher,
    headers,
  });

  const data = await response.json();
  console.log('IP through proxy:', data);
}

// ---------------------------------------------------------------------------
// Option B: Use Node's built-in proxy env vars
// ---------------------------------------------------------------------------
async function withEnvProxy() {
  // Set HTTPS_PROXY=http://proxy.example.com:8080 in your environment
  // Many HTTP libraries (including Node 18+ with --experimental-fetch)
  // respect these environment variables.

  const fetch = createStealthFetch({
    browser: 'chrome',
    session: true,
  });

  // The stealth headers are applied; proxy routing depends on your env
  const response = await fetch('https://httpbin.org/ip');
  const data = await response.json();
  console.log('Response:', data);
}

async function main() {
  console.log('=== Proxy Examples ===');
  console.log('Note: These examples require a working proxy to run.\n');

  // Uncomment the one you want to try:
  // await withUndiciProxy();
  // await withEnvProxy();

  console.log('See source code for proxy integration patterns.');
}

main().catch(console.error);
