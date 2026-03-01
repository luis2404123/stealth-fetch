/**
 * Basic usage of stealth-fetch.
 *
 * Just import and use exactly like the native fetch() API.
 * Stealth headers are automatically applied - zero config needed.
 *
 * Run: npx tsx examples/basic.ts
 */
import { stealthFetch, createStealthFetch } from 'stealth-fetch';

async function main() {
  // ----------------------------------------------------------------
  // 1. Simple GET - just swap fetch() for stealthFetch()
  // ----------------------------------------------------------------
  console.log('=== Simple GET ===');
  const response = await stealthFetch('https://httpbin.org/headers');
  const data = await response.json();
  console.log('Headers seen by server:', JSON.stringify(data.headers, null, 2));

  // ----------------------------------------------------------------
  // 2. POST request with JSON body
  // ----------------------------------------------------------------
  console.log('\n=== POST with JSON ===');
  const postResponse = await stealthFetch('https://httpbin.org/post', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Hello from stealth-fetch!' }),
  });
  const postData = await postResponse.json();
  console.log('POST response:', JSON.stringify(postData.headers, null, 2));

  // ----------------------------------------------------------------
  // 3. Lock to a specific browser
  // ----------------------------------------------------------------
  console.log('\n=== Chrome fingerprint ===');
  const chromeResponse = await stealthFetch('https://httpbin.org/headers', {
    browser: 'chrome',
  });
  const chromeData = await chromeResponse.json();
  console.log('Chrome User-Agent:', chromeData.headers['User-Agent']);

  // ----------------------------------------------------------------
  // 4. Create a configured instance with sticky session
  // ----------------------------------------------------------------
  console.log('\n=== Session mode (same fingerprint) ===');
  const sessionFetch = createStealthFetch({
    browser: 'firefox',
    session: true,
  });

  for (let i = 1; i <= 3; i++) {
    const res = await sessionFetch('https://httpbin.org/headers');
    const d = await res.json();
    console.log(`  Request ${i} UA: ${d.headers['User-Agent']}`);
  }
}

main().catch(console.error);
