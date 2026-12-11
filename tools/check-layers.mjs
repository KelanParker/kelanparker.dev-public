#!/usr/bin/env node
/**
 * TC1 enforcement (docs/03 §12): every <style> block in an .astro file must contain ONLY
 *   @layer components { … }
 * (comments and whitespace allowed). Astro's scoped CSS is otherwise unlayered and would override
 * utilities and the reduced-motion layer. `is:global` styles are rejected outright.
 * The single exception: an `is:inline` style whose only content is an @layer ORDER statement
 * (BaseLayout fixes the layer order before any stylesheet loads).
 *
 * Usage: node tools/check-layers.mjs   (exit 1 on violations)
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const SRC = join(ROOT, 'src');
const LAYER_ORDER = '@layer reset, tokens, base, layout, components, utilities, motion;';

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (p.endsWith('.astro')) yield p;
  }
}

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

/** Returns the remaining CSS after removing one or more top-level `@layer components { … }` blocks. */
function outsideComponentsLayer(css) {
  let rest = '';
  let i = 0;
  while (i < css.length) {
    const m = /@layer\s+components\s*\{/y;
    m.lastIndex = i;
    if (m.test(css)) {
      // Skip to the matching closing brace.
      let depth = 1;
      let j = m.lastIndex;
      while (j < css.length && depth > 0) {
        if (css[j] === '{') depth++;
        else if (css[j] === '}') depth--;
        j++;
      }
      if (depth !== 0) return '<<unbalanced braces>>';
      i = j;
    } else {
      rest += css[i];
      i++;
    }
  }
  return rest.trim();
}

const violations = [];
let blocks = 0;

for (const file of walk(SRC)) {
  const source = readFileSync(file, 'utf8');
  for (const match of source.matchAll(/<style([^>]*)>([\s\S]*?)<\/style>/g)) {
    blocks++;
    const attrs = match[1];
    const css = stripComments(match[2]).trim();
    const line = source.slice(0, match.index).split('\n').length;
    const where = `${relative(ROOT, file)}:${line}`;

    if (/\bis:global\b/.test(attrs)) {
      violations.push(`${where}  <style is:global> is not allowed in components`);
      continue;
    }
    if (/\bis:inline\b/.test(attrs)) {
      if (css.replace(/\s+/g, ' ') !== LAYER_ORDER) {
        violations.push(`${where}  inline <style> may only contain the layer order statement`);
      }
      continue;
    }
    const outside = outsideComponentsLayer(css);
    if (outside) {
      violations.push(`${where}  CSS outside @layer components: ${outside.slice(0, 80).replace(/\s+/g, ' ')}…`);
    }
  }
}

if (violations.length) {
  console.error(`check:layers FAILED (${violations.length} violation(s) in ${blocks} style blocks):`);
  for (const v of violations) console.error(`  ✗ ${v}`);
  process.exit(1);
}
console.log(`check:layers passed: ${blocks} <style> blocks, all wrapped in @layer components.`);
