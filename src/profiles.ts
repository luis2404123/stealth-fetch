import type { BrowserType, BrowserProfile, OSType } from './types';

// ---------------------------------------------------------------------------
// Version ranges
// ---------------------------------------------------------------------------

/** Chrome version range: 120-131 */
const CHROME_VERSIONS = [120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131] as const;

/** Firefox version range: 120-131 */
const FIREFOX_VERSIONS = [120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131] as const;

/** Safari versions: 17.0-17.6, 18.0-18.2 */
const SAFARI_VERSIONS = [
  { major: 17, minor: 0 },
  { major: 17, minor: 1 },
  { major: 17, minor: 2 },
  { major: 17, minor: 3 },
  { major: 17, minor: 4 },
  { major: 17, minor: 5 },
  { major: 17, minor: 6 },
  { major: 18, minor: 0 },
  { major: 18, minor: 1 },
  { major: 18, minor: 2 },
] as const;

/** Edge version range: 120-131 */
const EDGE_VERSIONS = [120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131] as const;

// ---------------------------------------------------------------------------
// OS platform strings
// ---------------------------------------------------------------------------

const OS_PLATFORM_STRING: Record<OSType, string> = {
  windows: 'Windows NT 10.0; Win64; x64',
  macos: 'Macintosh; Intel Mac OS X 10_15_7',
  linux: 'X11; Linux x86_64',
};

const OS_SEC_CH_UA_PLATFORM: Record<OSType, string> = {
  windows: '"Windows"',
  macos: '"macOS"',
  linux: '"Linux"',
};

// ---------------------------------------------------------------------------
// Sec-CH-UA "Not A Brand" rotation
// ---------------------------------------------------------------------------

/**
 * Chromium rotates the "Not A Brand" grease token across versions.
 * These are real values observed in the wild.
 */
const NOT_A_BRAND_TOKENS = [
  '"Not/A)Brand";v="8"',
  '"Not A;Brand";v="99"',
  '"Not.A/Brand";v="8"',
  '"Not_A Brand";v="8"',
  '"Not)A;Brand";v="24"',
] as const;

function buildSecChUa(brand: string, version: number): string {
  const notBrand = NOT_A_BRAND_TOKENS[version % NOT_A_BRAND_TOKENS.length];
  return `${notBrand}, "Chromium";v="${version}", "${brand}";v="${version}"`;
}

// ---------------------------------------------------------------------------
// Chrome profile builder
// ---------------------------------------------------------------------------

/**
 * Chrome header order (captured from Chrome DevTools Network tab):
 *
 *   Host, Connection, sec-ch-ua, sec-ch-ua-mobile, sec-ch-ua-platform,
 *   Upgrade-Insecure-Requests, User-Agent, Accept, Sec-Fetch-Site,
 *   Sec-Fetch-Mode, Sec-Fetch-User, Sec-Fetch-Dest, Accept-Encoding,
 *   Accept-Language, Priority
 *
 * Key characteristics:
 *   - Client Hints (sec-ch-ua*) appear early, before User-Agent
 *   - Accept-Encoding comes before Accept-Language
 *   - Priority header added in Chrome 124+
 */
function buildChromeProfile(version: number, os: OSType): BrowserProfile {
  const platform = OS_PLATFORM_STRING[os];
  const userAgent = `Mozilla/5.0 (${platform}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${version}.0.0.0 Safari/537.36`;
  const secChUa = buildSecChUa('Google Chrome', version);
  const secChUaPlatform = OS_SEC_CH_UA_PLATFORM[os];

  const headers: Record<string, string> = {
    'Host': '',
    'Connection': 'keep-alive',
    'sec-ch-ua': secChUa,
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': secChUaPlatform,
    'Upgrade-Insecure-Requests': '1',
    'User-Agent': userAgent,
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
    'Sec-Fetch-Site': 'none',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-User': '?1',
    'Sec-Fetch-Dest': 'document',
    'Accept-Encoding': 'gzip, deflate, br, zstd',
    'Accept-Language': '',
  };

  const headerOrder = [
    'Host',
    'Connection',
    'sec-ch-ua',
    'sec-ch-ua-mobile',
    'sec-ch-ua-platform',
    'Upgrade-Insecure-Requests',
    'User-Agent',
    'Accept',
    'Sec-Fetch-Site',
    'Sec-Fetch-Mode',
    'Sec-Fetch-User',
    'Sec-Fetch-Dest',
    'Accept-Encoding',
    'Accept-Language',
  ];

  // Chrome 124+ includes the Priority header
  if (version >= 124) {
    headers['Priority'] = 'u=0, i';
    headerOrder.push('Priority');
  }

  return {
    browser: 'chrome',
    version,
    os,
    userAgent,
    headers,
    headerOrder,
  };
}

// ---------------------------------------------------------------------------
// Firefox profile builder
// ---------------------------------------------------------------------------

/**
 * Firefox header order (captured from Firefox Network Inspector):
 *
 *   Host, User-Agent, Accept, Accept-Language, Accept-Encoding,
 *   Connection, Upgrade-Insecure-Requests, Sec-Fetch-Dest,
 *   Sec-Fetch-Mode, Sec-Fetch-Site, Sec-Fetch-User, Priority
 *
 * Key differences from Chrome:
 *   - No sec-ch-ua headers (Firefox does not implement Client Hints)
 *   - User-Agent comes 2nd (vs 7th in Chrome)
 *   - Accept-Language before Accept-Encoding (Chrome reverses this)
 *   - Priority header present since Firefox 120
 */
function buildFirefoxProfile(version: number, os: OSType): BrowserProfile {
  const platform = OS_PLATFORM_STRING[os];
  const userAgent = `Mozilla/5.0 (${platform}; rv:${version}.0) Gecko/20100101 Firefox/${version}.0`;

  return {
    browser: 'firefox',
    version,
    os,
    userAgent,
    headers: {
      'Host': '',
      'User-Agent': userAgent,
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/png,image/svg+xml,*/*;q=0.8',
      'Accept-Language': '',
      'Accept-Encoding': 'gzip, deflate, br, zstd',
      'Connection': 'keep-alive',
      'Upgrade-Insecure-Requests': '1',
      'Sec-Fetch-Dest': 'document',
      'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Site': 'none',
      'Sec-Fetch-User': '?1',
      'Priority': 'u=0, i',
    },
    headerOrder: [
      'Host',
      'User-Agent',
      'Accept',
      'Accept-Language',
      'Accept-Encoding',
      'Connection',
      'Upgrade-Insecure-Requests',
      'Sec-Fetch-Dest',
      'Sec-Fetch-Mode',
      'Sec-Fetch-Site',
      'Sec-Fetch-User',
      'Priority',
    ],
  };
}

// ---------------------------------------------------------------------------
// Safari profile builder
// ---------------------------------------------------------------------------

/**
 * Safari header order (captured from Safari Web Inspector):
 *
 *   Host, Accept, Sec-Fetch-Site, Accept-Encoding, Sec-Fetch-Mode,
 *   User-Agent, Accept-Language, Sec-Fetch-Dest, Connection
 *
 * Key differences:
 *   - No sec-ch-ua headers (Safari does not implement Client Hints)
 *   - Accept comes very early (2nd position)
 *   - User-Agent is in the middle (6th position)
 *   - No Upgrade-Insecure-Requests
 *   - No Sec-Fetch-User
 *   - No Priority header
 *   - Simpler Accept-Encoding (no zstd)
 *   - Simpler Accept (no avif, webp, png, svg)
 */
function buildSafariProfile(version: { major: number; minor: number }, _os: OSType): BrowserProfile {
  // Safari runs almost exclusively on macOS
  const effectiveOS: OSType = 'macos';
  const platform = OS_PLATFORM_STRING[effectiveOS];
  const webkitVersion = '605.1.15';
  const versionStr = `${version.major}.${version.minor}`;
  const userAgent = `Mozilla/5.0 (${platform}) AppleWebKit/${webkitVersion} (KHTML, like Gecko) Version/${versionStr} Safari/${webkitVersion}`;

  return {
    browser: 'safari',
    version: version.major,
    os: effectiveOS,
    userAgent,
    headers: {
      'Host': '',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Sec-Fetch-Site': 'none',
      'Accept-Encoding': 'gzip, deflate, br',
      'Sec-Fetch-Mode': 'navigate',
      'User-Agent': userAgent,
      'Accept-Language': '',
      'Sec-Fetch-Dest': 'document',
      'Connection': 'keep-alive',
    },
    headerOrder: [
      'Host',
      'Accept',
      'Sec-Fetch-Site',
      'Accept-Encoding',
      'Sec-Fetch-Mode',
      'User-Agent',
      'Accept-Language',
      'Sec-Fetch-Dest',
      'Connection',
    ],
  };
}

// ---------------------------------------------------------------------------
// Edge profile builder
// ---------------------------------------------------------------------------

/**
 * Edge header order (nearly identical to Chrome - both Chromium-based):
 *
 *   Host, Connection, sec-ch-ua, sec-ch-ua-mobile, sec-ch-ua-platform,
 *   Upgrade-Insecure-Requests, User-Agent, Accept, Sec-Fetch-Site,
 *   Sec-Fetch-Mode, Sec-Fetch-User, Sec-Fetch-Dest, Accept-Encoding,
 *   Accept-Language
 *
 * Differences from Chrome:
 *   - sec-ch-ua brand says "Microsoft Edge" instead of "Google Chrome"
 *   - User-Agent includes "Edg/" suffix
 */
function buildEdgeProfile(version: number, os: OSType): BrowserProfile {
  const platform = OS_PLATFORM_STRING[os];
  const userAgent = `Mozilla/5.0 (${platform}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${version}.0.0.0 Safari/537.36 Edg/${version}.0.0.0`;
  const secChUa = buildSecChUa('Microsoft Edge', version);
  const secChUaPlatform = OS_SEC_CH_UA_PLATFORM[os];

  const headers: Record<string, string> = {
    'Host': '',
    'Connection': 'keep-alive',
    'sec-ch-ua': secChUa,
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': secChUaPlatform,
    'Upgrade-Insecure-Requests': '1',
    'User-Agent': userAgent,
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
    'Sec-Fetch-Site': 'none',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-User': '?1',
    'Sec-Fetch-Dest': 'document',
    'Accept-Encoding': 'gzip, deflate, br, zstd',
    'Accept-Language': '',
  };

  const headerOrder = [
    'Host',
    'Connection',
    'sec-ch-ua',
    'sec-ch-ua-mobile',
    'sec-ch-ua-platform',
    'Upgrade-Insecure-Requests',
    'User-Agent',
    'Accept',
    'Sec-Fetch-Site',
    'Sec-Fetch-Mode',
    'Sec-Fetch-User',
    'Sec-Fetch-Dest',
    'Accept-Encoding',
    'Accept-Language',
  ];

  // Edge 124+ includes the Priority header (same as Chrome)
  if (version >= 124) {
    headers['Priority'] = 'u=0, i';
    headerOrder.push('Priority');
  }

  return {
    browser: 'edge',
    version,
    os,
    userAgent,
    headers,
    headerOrder,
  };
}

// ---------------------------------------------------------------------------
// Random selection helpers
// ---------------------------------------------------------------------------

function randomPick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Pick a random OS, weighted to approximate real-world desktop market share.
 * Windows ~45%, macOS ~40%, Linux ~15%
 */
function randomOS(): OSType {
  const r = Math.random();
  if (r < 0.45) return 'windows';
  if (r < 0.85) return 'macos';
  return 'linux';
}

/**
 * Pick a random browser weighted by real-world market share.
 * Chrome ~65%, Safari ~18%, Edge ~8%, Firefox ~9%
 */
function pickRandomBrowser(): BrowserType {
  const r = Math.random();
  if (r < 0.65) return 'chrome';
  if (r < 0.83) return 'safari';
  if (r < 0.91) return 'edge';
  return 'firefox';
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Generate a random browser profile for the given browser type and OS.
 *
 * If no browser type is specified, one is chosen at random weighted by
 * real-world market share. If no OS is specified, one is chosen at random
 * weighted by desktop market share.
 *
 * @param browser - Optional browser type to lock to
 * @param os - Optional OS to lock to
 * @returns A complete browser profile with headers and ordering
 */
export function getRandomProfile(browser?: BrowserType, os?: OSType): BrowserProfile {
  const selectedBrowser = browser ?? pickRandomBrowser();
  const selectedOS = os ?? randomOS();

  switch (selectedBrowser) {
    case 'chrome':
      return buildChromeProfile(randomPick(CHROME_VERSIONS), selectedOS);
    case 'firefox':
      return buildFirefoxProfile(randomPick(FIREFOX_VERSIONS), selectedOS);
    case 'safari':
      return buildSafariProfile(randomPick(SAFARI_VERSIONS), selectedOS);
    case 'edge':
      return buildEdgeProfile(randomPick(EDGE_VERSIONS), selectedOS);
  }
}

/**
 * All available browser types.
 */
export const BROWSER_TYPES: BrowserType[] = ['chrome', 'firefox', 'safari', 'edge'];
