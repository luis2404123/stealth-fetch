import type { BrowserType, Fingerprint, OSType } from './types';
import { getRandomProfile } from './profiles';

/**
 * Realistic Accept-Language header variations.
 *
 * These represent common language combinations seen in the wild.
 * Each array is a list of language tags that will be joined with
 * decreasing quality values (e.g., "en-US,en;q=0.9,fr;q=0.8").
 */
const LANGUAGE_VARIANTS: string[][] = [
  ['en-US', 'en'],
  ['en-GB', 'en'],
  ['en-US', 'en', 'fr'],
  ['en-US', 'en', 'de'],
  ['en-US', 'en', 'es'],
  ['en-GB', 'en', 'fr'],
  ['en-US', 'en', 'ja'],
  ['en-CA', 'en', 'fr-CA', 'fr'],
  ['en-AU', 'en'],
  ['en-US', 'en', 'pt-BR', 'pt'],
  ['de-DE', 'de', 'en-US', 'en'],
  ['fr-FR', 'fr', 'en-US', 'en'],
  ['es-ES', 'es', 'en-US', 'en'],
  ['pt-BR', 'pt', 'en-US', 'en'],
  ['ja-JP', 'ja', 'en-US', 'en'],
  ['nl-NL', 'nl', 'en-US', 'en'],
  ['it-IT', 'it', 'en-US', 'en'],
  ['ko-KR', 'ko', 'en-US', 'en'],
  ['zh-CN', 'zh', 'en-US', 'en'],
  ['pl-PL', 'pl', 'en-US', 'en'],
];

/**
 * Build a realistic Accept-Language header value from a list of language tags.
 *
 * The first language gets no quality value (implicitly q=1.0).
 * Subsequent languages get decreasing quality values: q=0.9, q=0.8, etc.
 *
 * @example
 * buildAcceptLanguage(['en-US', 'en', 'fr'])
 * // => "en-US,en;q=0.9,fr;q=0.8"
 */
function buildAcceptLanguage(languages: string[]): string {
  return languages
    .map((lang, i) => {
      if (i === 0) return lang;
      const q = Math.max(0.1, 1 - i * 0.1).toFixed(1);
      return `${lang};q=${q}`;
    })
    .join(',');
}

/**
 * Generate a new browser fingerprint with a consistent identity.
 *
 * A fingerprint bundles a browser profile (User-Agent, headers, header order)
 * with an Accept-Language value. Once generated, the same fingerprint should
 * be reused for all requests within a session to maintain consistency.
 *
 * @param browser - Optional browser type to lock to. Random if omitted.
 * @param os - Optional OS to lock to. Random if omitted.
 * @returns A complete fingerprint ready for use in requests.
 */
export function generateFingerprint(browser?: BrowserType, os?: OSType): Fingerprint {
  const profile = getRandomProfile(browser, os);
  const languages = LANGUAGE_VARIANTS[Math.floor(Math.random() * LANGUAGE_VARIANTS.length)];
  const acceptLanguage = buildAcceptLanguage(languages);

  return {
    profile,
    acceptLanguage,
    createdAt: Date.now(),
  };
}
