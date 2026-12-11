import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * MCR showcase anonymity (Kelan, 2026-12-10). The public site presents the internal tablet system only as
 * "Tharu FM MCR (demo)". The real station, its channel names and the original project codename must never
 * appear in anything the site publishes.
 *
 * The denied terms are SHA-256 hashes of their lowercase words, kept in a local, git-ignored list. Text is split into lowercase alphanumeric words, and every run of 1–4 consecutive words is hashed
 * and compared. To add a term: hash its lowercase words joined by single spaces, e.g.
 * `node -e "console.log(require('crypto').createHash('sha256').update('two words').digest('hex'))"`.
 */
// The hashes are not committed: short names are easy to recover from a published hash. They live in the
// git-ignored tests/support/denied-terms.local.txt (one SHA-256 per line). Without that file the checks
// have nothing to compare against, and a warning says so.
const LOCAL_LIST = fileURLToPath(new URL('./denied-terms.local.txt', import.meta.url));
const DENIED = new Set(
  existsSync(LOCAL_LIST)
    ? readFileSync(LOCAL_LIST, 'utf8')
        .split(/\s+/)
        .filter((h) => /^[0-9a-f]{64}$/.test(h))
    : [],
);
if (DENIED.size === 0)
  console.warn('anonymity: tests/support/denied-terms.local.txt is missing; denied-term checks are inactive.');

const MAX_WORDS = 4;
const sha = (s: string) => createHash('sha256').update(s).digest('hex');

/** Returns the word positions of denied terms found in `text` (never the terms themselves). */
export function deniedTermHits(text: string): string[] {
  const words = text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const hits: string[] = [];
  for (let i = 0; i < words.length; i++) {
    for (let n = 1; n <= MAX_WORDS && i + n <= words.length; n++) {
      if (DENIED.has(sha(words.slice(i, i + n).join(' ')))) hits.push(`word ${i} (${n} word${n > 1 ? 's' : ''})`);
    }
  }
  return hits;
}
