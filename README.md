# stealth-fetch

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3+-3178c6.svg)](https://www.typescriptlang.org/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](#zero-dependencies)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-339933.svg)](https://nodejs.org/)

**Make your HTTP requests look human. Zero config.**

A drop-in replacement for the native `fetch()` API that automatically adds realistic browser headers with correct ordering. No configuration needed -- just swap `fetch` for `stealthFetch` and your requests look like real browser traffic.

---

## The Problem

Bot detection systems don't just check if you have a User-Agent. They analyze **which headers** you send and **in what order**. Every browser has a unique header fingerprint:

| Signal | Native `fetch()` | `stealthFetch()` |
|---|---|---|
| **User-Agent** | `node` or missing | Real Chrome/Firefox/Safari/Edge UA |
| **Accept** | `*/*` | Browser-specific accept string |
| **Accept-Language** | Missing | `en-US,en;q=0.9` |
| **Accept-Encoding** | Missing | `gzip, deflate, br, zstd` |
| **sec-ch-ua** | Missing | `"Chromium";v="131", "Google Chrome";v="131"` |
| **sec-ch-ua-mobile** | Missing | `?0` |
| **sec-ch-ua-platform** | Missing | `"Windows"` |
| **Sec-Fetch-Site** | Missing | `none` |
| **Sec-Fetch-Mode** | Missing | `navigate` |
| **Sec-Fetch-User** | Missing | `?1` |
| **Sec-Fetch-Dest** | Missing | `document` |
| **Header Order** | Alphabetical | Browser-specific (Chrome, Firefox, Safari, Edge each order headers differently) |
| **Total headers** | 2-3 | 12-15+ |

Native `fetch()` screams "I'm a script." `stealth-fetch` makes you blend in.

---

## Installation

```bash
npm install stealth-fetch
```

---

## Quick Start

```typescript
import { stealthFetch } from 'stealth-fetch'

const response = await stealthFetch('https://example.com')
const data = await response.json()
```

That's it. Three lines. Your request now looks like it came from a real browser.

---

## API

### `stealthFetch(url, options?)`

Drop-in replacement for `fetch()`. Accepts all standard fetch options plus stealth-specific options.

```typescript
import { stealthFetch } from 'stealth-fetch'

// Simple GET
const response = await stealthFetch('https://example.com')

// POST with JSON body
const response = await stealthFetch('https://api.example.com/data', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ key: 'value' }),
})

// With stealth options
const response = await stealthFetch('https://example.com', {
  browser: 'chrome',   // chrome | firefox | safari | edge
  session: true,        // sticky fingerprint
})
```

### `createStealthFetch(config?)`

Create a pre-configured instance. Useful for reusing settings across multiple requests.

```typescript
import { createStealthFetch } from 'stealth-fetch'

const fetch = createStealthFetch({
  browser: 'chrome',
  session: true,
})

// All requests use the same Chrome fingerprint
const res1 = await fetch('https://example.com/page1')
const res2 = await fetch('https://example.com/page2')
```

---

## Options

All standard `fetch()` options are supported (`method`, `headers`, `body`, `signal`, `redirect`, etc.) plus:

| Option | Type | Default | Description |
|---|---|---|---|
| `browser` | `'chrome' \| 'firefox' \| 'safari' \| 'edge'` | Random | Browser to emulate. Random selection is weighted by real-world market share. |
| `os` | `'windows' \| 'macos' \| 'linux'` | Random | OS to emulate. Affects User-Agent and sec-ch-ua-platform. |
| `session` | `boolean` | `false` | Reuse the same fingerprint across all requests from this instance. |
| `defaultHeaders` | `Record<string, string>` | `undefined` | Extra headers to include with every request. Only available in `createStealthFetch()`. |

---

## Browser Profiles

Each browser profile generates headers that match the real browser's exact behavior, including **header order**. This is what makes `stealth-fetch` different from simply setting a User-Agent string.

### Chrome (versions 120-131)

```
Host: example.com
Connection: keep-alive
sec-ch-ua: "Not/A)Brand";v="8", "Chromium";v="131", "Google Chrome";v="131"
sec-ch-ua-mobile: ?0
sec-ch-ua-platform: "Windows"
Upgrade-Insecure-Requests: 1
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ...
Accept: text/html,application/xhtml+xml,application/xml;q=0.9,...
Sec-Fetch-Site: none
Sec-Fetch-Mode: navigate
Sec-Fetch-User: ?1
Sec-Fetch-Dest: document
Accept-Encoding: gzip, deflate, br, zstd
Accept-Language: en-US,en;q=0.9
Priority: u=0, i
```

### Firefox (versions 120-131)

```
Host: example.com
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:131.0) Gecko/20100101 Firefox/131.0
Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,...
Accept-Language: en-US,en;q=0.9
Accept-Encoding: gzip, deflate, br, zstd
Connection: keep-alive
Upgrade-Insecure-Requests: 1
Sec-Fetch-Dest: document
Sec-Fetch-Mode: navigate
Sec-Fetch-Site: none
Sec-Fetch-User: ?1
Priority: u=0, i
```

### Safari (versions 17-18)

```
Host: example.com
Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8
Sec-Fetch-Site: none
Accept-Encoding: gzip, deflate, br
Sec-Fetch-Mode: navigate
User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 ...
Accept-Language: en-US,en;q=0.9
Sec-Fetch-Dest: document
Connection: keep-alive
```

### Edge (versions 120-131)

```
Host: example.com
Connection: keep-alive
sec-ch-ua: "Not/A)Brand";v="8", "Chromium";v="131", "Microsoft Edge";v="131"
sec-ch-ua-mobile: ?0
sec-ch-ua-platform: "Windows"
Upgrade-Insecure-Requests: 1
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ... Edg/131.0.0.0
Accept: text/html,application/xhtml+xml,application/xml;q=0.9,...
Sec-Fetch-Site: none
Sec-Fetch-Mode: navigate
Sec-Fetch-User: ?1
Sec-Fetch-Dest: document
Accept-Encoding: gzip, deflate, br, zstd
Accept-Language: en-US,en;q=0.9
Priority: u=0, i
```

Notice how each browser orders its headers differently. Chrome puts `sec-ch-ua` before `User-Agent`. Firefox puts `User-Agent` second. Safari puts `Accept` before everything else. Detection systems fingerprint this ordering -- and `stealth-fetch` nails it for every browser.

**Random selection** is weighted by real-world market share: Chrome (~65%), Safari (~18%), Firefox (~9%), Edge (~8%).

---

## Session / Sticky Fingerprint

By default, each request generates a new random fingerprint. Enable `session` mode to reuse the same identity across requests -- important when websites track consistency:

```typescript
import { createStealthFetch } from 'stealth-fetch'

const fetch = createStealthFetch({
  browser: 'chrome',
  session: true,
})

// All three requests share the same User-Agent, Accept-Language,
// sec-ch-ua, and other fingerprint values
const page1 = await fetch('https://example.com/page1')
const page2 = await fetch('https://example.com/page2')
const page3 = await fetch('https://example.com/page3')
```

Without `session: true`, each request gets a randomly generated fingerprint with different version numbers, language preferences, and OS details.

---

## Advanced Usage

### Access generated fingerprints

```typescript
import { generateFingerprint, getRandomProfile } from 'stealth-fetch'

// Generate a full fingerprint
const fingerprint = generateFingerprint('chrome')
console.log(fingerprint.profile.userAgent)
console.log(fingerprint.acceptLanguage)

// Get just a browser profile
const profile = getRandomProfile('firefox')
console.log(profile.headers)
console.log(profile.headerOrder)
```

### Custom headers merge

Your headers always take priority over generated stealth headers:

```typescript
import { stealthFetch } from 'stealth-fetch'

const response = await stealthFetch('https://api.example.com/data', {
  headers: {
    'Authorization': 'Bearer token123',
    'X-Custom': 'value',
    // You can even override stealth headers if needed:
    'Accept-Language': 'fr-FR,fr;q=0.9',
  },
})
```

### POST / PUT / PATCH requests

Non-navigation requests automatically adjust their Sec-Fetch headers to match what a real browser would send for XHR/fetch calls:

```typescript
const response = await stealthFetch('https://api.example.com/data', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ key: 'value' }),
})
// Sec-Fetch-Mode: cors       (instead of navigate)
// Sec-Fetch-Dest: empty      (instead of document)
// Sec-Fetch-Site: same-origin (instead of none)
// Accept: application/json, text/plain, */*
```

---

## Zero Dependencies

`stealth-fetch` has **zero runtime dependencies**. It uses the native `fetch()` API available in Node.js 18+, Deno, Bun, and modern browsers.

### Tiny footprint

The entire library is a handful of TypeScript files with no external code. Your bundle size increase is negligible -- just the browser profile database and header ordering logic.

### Negligible overhead

Header generation is simple string concatenation and object merging. It adds microseconds to your request time, completely invisible compared to network latency.

---

## Compatibility

| Runtime | Version | Support |
|---|---|---|
| Node.js | >= 18 | Full |
| Deno | >= 1.0 | Full |
| Bun | >= 1.0 | Full |

---

## License

[MIT](LICENSE)

---

Built by **[BirdProxies](https://birdproxies.com)** -- Premium Proxy Provider
