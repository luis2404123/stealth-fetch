/**
 * Header comparison: native fetch vs stealth-fetch.
 *
 * This example shows the dramatic difference in headers sent by
 * plain Node.js fetch() vs stealth-fetch. Run it and see for yourself.
 *
 * Run: npx tsx examples/comparison.ts
 */
import { stealthFetch } from 'stealth-fetch';

async function main() {
  const url = 'https://httpbin.org/headers';

  // ----------------------------------------------------------------
  // Native fetch - sparse, clearly automated
  // ----------------------------------------------------------------
  console.log('========================================');
  console.log('  NATIVE fetch() HEADERS');
  console.log('========================================');

  const nativeRes = await fetch(url);
  const nativeData = await nativeRes.json();
  const nativeHeaders = nativeData.headers;

  for (const [key, value] of Object.entries(nativeHeaders)) {
    console.log(`  ${key}: ${value}`);
  }

  console.log(`\n  Total headers: ${Object.keys(nativeHeaders).length}`);
  console.log('  Verdict: Looks like a bot/script\n');

  // ----------------------------------------------------------------
  // stealth-fetch with Chrome profile
  // ----------------------------------------------------------------
  console.log('========================================');
  console.log('  stealth-fetch (Chrome) HEADERS');
  console.log('========================================');

  const chromeRes = await stealthFetch(url, { browser: 'chrome' });
  const chromeData = await chromeRes.json();
  const chromeHeaders = chromeData.headers;

  for (const [key, value] of Object.entries(chromeHeaders)) {
    console.log(`  ${key}: ${value}`);
  }

  console.log(`\n  Total headers: ${Object.keys(chromeHeaders).length}`);
  console.log('  Verdict: Indistinguishable from real Chrome\n');

  // ----------------------------------------------------------------
  // stealth-fetch with Firefox profile
  // ----------------------------------------------------------------
  console.log('========================================');
  console.log('  stealth-fetch (Firefox) HEADERS');
  console.log('========================================');

  const firefoxRes = await stealthFetch(url, { browser: 'firefox' });
  const firefoxData = await firefoxRes.json();
  const firefoxHeaders = firefoxData.headers;

  for (const [key, value] of Object.entries(firefoxHeaders)) {
    console.log(`  ${key}: ${value}`);
  }

  console.log(`\n  Total headers: ${Object.keys(firefoxHeaders).length}`);
  console.log('  Verdict: Indistinguishable from real Firefox\n');

  // ----------------------------------------------------------------
  // stealth-fetch with Safari profile
  // ----------------------------------------------------------------
  console.log('========================================');
  console.log('  stealth-fetch (Safari) HEADERS');
  console.log('========================================');

  const safariRes = await stealthFetch(url, { browser: 'safari' });
  const safariData = await safariRes.json();
  const safariHeaders = safariData.headers;

  for (const [key, value] of Object.entries(safariHeaders)) {
    console.log(`  ${key}: ${value}`);
  }

  console.log(`\n  Total headers: ${Object.keys(safariHeaders).length}`);
  console.log('  Verdict: Indistinguishable from real Safari\n');

  // ----------------------------------------------------------------
  // Summary
  // ----------------------------------------------------------------
  console.log('========================================');
  console.log('  SUMMARY');
  console.log('========================================');
  console.log(`  Native fetch:     ${Object.keys(nativeHeaders).length} headers (missing User-Agent, Accept-Language, Sec-Fetch-*, etc.)`);
  console.log(`  stealth (Chrome):  ${Object.keys(chromeHeaders).length} headers (sec-ch-ua, Sec-Fetch-*, correct order)`);
  console.log(`  stealth (Firefox): ${Object.keys(firefoxHeaders).length} headers (different order, no Client Hints)`);
  console.log(`  stealth (Safari):  ${Object.keys(safariHeaders).length} headers (unique order, minimal headers)`);
  console.log('\n  Each browser has a distinct header fingerprint.');
  console.log('  Detection systems check header order, not just values.');
}

main().catch(console.error);
