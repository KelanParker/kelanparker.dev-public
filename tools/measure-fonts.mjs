#!/usr/bin/env node
/**
 * Measures the self-hosted WOFF2 files in public/fonts (D3: "download, measure, subset where appropriate").
 * No dependencies: parses the WOFF2 header + table directory, Brotli-decompresses the table stream with
 * node:zlib, then reads head / hhea / OS/2 / cmap / fvar / name / GSUB.
 *
 * Output: a table of sizes, glyph coverage, axes, OpenType features, and the fallback-font metric
 * overrides (size-adjust / ascent-override / descent-override / line-gap-override) used in fonts.css.
 *
 * Usage: node tools/measure-fonts.mjs [--json]
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { brotliDecompressSync, gzipSync } from 'node:zlib';

const FONT_DIR = new URL('../public/fonts/', import.meta.url);

// WOFF2 known-table index (spec §4.1), in order; note the padded 4-char tags 'cvt ', 'CFF ', 'SVG '.
const KNOWN_TAGS = [
  'cmap',
  'head',
  'hhea',
  'hmtx',
  'maxp',
  'name',
  'OS/2',
  'post',
  'cvt ',
  'fpgm',
  'glyf',
  'loca',
  'prep',
  'CFF ',
  'VORG',
  'EBDT',
  'EBLC',
  'gasp',
  'hdmx',
  'kern',
  'LTSH',
  'PCLT',
  'VDMX',
  'vhea',
  'vmtx',
  'BASE',
  'GDEF',
  'GPOS',
  'GSUB',
  'EBSC',
  'JSTF',
  'MATH',
  'CBDT',
  'CBLC',
  'COLR',
  'CPAL',
  'SVG ',
  'sbix',
  'acnt',
  'avar',
  'bdat',
  'bloc',
  'bsln',
  'cvar',
  'fdsc',
  'feat',
  'fmtx',
  'fvar',
  'gvar',
  'hsty',
  'just',
  'lcar',
  'mort',
  'morx',
  'opbd',
  'prop',
  'trak',
  'Zapf',
  'Silf',
  'Glat',
  'Gloc',
  'Feat',
  'Sill',
];

/**
 * Fallback system fonts and their metrics (unitsPerEm-normalised average Latin character width and
 * vertical metrics). Values are the published metrics used by Capsize/Fontaine for these fonts.
 */
const FALLBACKS = {
  Arial: { unitsPerEm: 2048, xWidthAvg: 904 },
  'Courier New': { unitsPerEm: 2048, xWidthAvg: 1229 },
  Georgia: { unitsPerEm: 2048, xWidthAvg: 913 },
};

/** English letter frequencies (incl. space) used to weight average character width, as Capsize does. */
const WEIGHTS = {
  ' ': 0.1818,
  e: 0.1046,
  t: 0.0746,
  a: 0.0666,
  o: 0.0614,
  i: 0.0571,
  n: 0.0565,
  s: 0.0525,
  r: 0.0517,
  h: 0.0434,
  l: 0.0326,
  d: 0.0313,
  u: 0.0234,
  c: 0.0213,
  m: 0.0202,
  f: 0.0187,
  g: 0.0161,
  y: 0.0158,
  p: 0.0148,
  w: 0.0144,
  b: 0.0122,
  v: 0.0083,
  k: 0.0063,
  x: 0.0015,
  j: 0.0011,
  q: 0.0009,
  z: 0.0007,
};

function readBase128(buf, state) {
  let value = 0;
  for (let i = 0; i < 5; i++) {
    const byte = buf[state.pos++];
    value = value * 128 + (byte & 0x7f);
    if (!(byte & 0x80)) return value;
  }
  throw new Error('Invalid UIntBase128');
}

function parseWoff2(file) {
  const buf = readFileSync(file);
  if (buf.toString('latin1', 0, 4) !== 'wOF2') throw new Error(`${file} is not WOFF2`);
  const numTables = buf.readUInt16BE(12);
  const totalSfntSize = buf.readUInt32BE(16);
  const totalCompressedSize = buf.readUInt32BE(20);
  const state = { pos: 48 };
  const tables = [];
  for (let i = 0; i < numTables; i++) {
    const flags = buf[state.pos++];
    const tagIndex = flags & 0x3f;
    let tag;
    if (tagIndex === 63) {
      tag = buf.toString('latin1', state.pos, state.pos + 4);
      state.pos += 4;
    } else tag = KNOWN_TAGS[tagIndex];
    const transformVersion = (flags >> 6) & 0x03;
    const origLength = readBase128(buf, state);
    const isGlyfLoca = tag === 'glyf' || tag === 'loca';
    const transformed = isGlyfLoca ? transformVersion !== 3 : transformVersion !== 0;
    const length = transformed ? readBase128(buf, state) : origLength;
    tables.push({ tag, origLength, length, transformed });
  }
  const stream = brotliDecompressSync(buf.subarray(state.pos, state.pos + totalCompressedSize));
  let offset = 0;
  const data = {};
  for (const t of tables) {
    if (!t.transformed) data[t.tag] = stream.subarray(offset, offset + t.length);
    offset += t.length;
  }
  return { bytes: buf.length, totalSfntSize, tables, data };
}

function parseHead(b) {
  return { unitsPerEm: b.readUInt16BE(18) };
}
function parseHhea(b) {
  return {
    ascender: b.readInt16BE(4),
    descender: b.readInt16BE(6),
    lineGap: b.readInt16BE(8),
    numberOfHMetrics: b.readUInt16BE(34),
  };
}
function parseOS2(b) {
  return {
    xAvgCharWidth: b.readInt16BE(2),
    fsSelection: b.readUInt16BE(62),
    typoAscender: b.readInt16BE(68),
    typoDescender: b.readInt16BE(70),
    typoLineGap: b.readInt16BE(72),
    winAscent: b.readUInt16BE(74),
    winDescent: b.readUInt16BE(76),
    xHeight: b.length > 88 ? b.readInt16BE(86) : null,
    capHeight: b.length > 90 ? b.readInt16BE(88) : null,
  };
}

/** Returns Map<codepoint, glyphId> from cmap format 4 or 12. */
function parseCmap(b) {
  const numSub = b.readUInt16BE(2);
  let best = null;
  for (let i = 0; i < numSub; i++) {
    const platform = b.readUInt16BE(4 + i * 8);
    const encoding = b.readUInt16BE(6 + i * 8);
    const off = b.readUInt32BE(8 + i * 8);
    const format = b.readUInt16BE(off);
    if (format === 12 && (platform === 3 || platform === 0)) best = { off, format };
    else if (format === 4 && platform === 3 && encoding === 1 && !best) best = { off, format };
  }
  const map = new Map();
  if (!best) return map;
  const { off, format } = best;
  if (format === 12) {
    const nGroups = b.readUInt32BE(off + 12);
    for (let g = 0; g < nGroups; g++) {
      const p = off + 16 + g * 12;
      const start = b.readUInt32BE(p),
        end = b.readUInt32BE(p + 4),
        gid = b.readUInt32BE(p + 8);
      for (let c = start; c <= end; c++) map.set(c, gid + (c - start));
    }
  } else {
    const segX2 = b.readUInt16BE(off + 6);
    const ends = off + 14,
      starts = ends + segX2 + 2,
      deltas = starts + segX2,
      ranges = deltas + segX2;
    for (let s = 0; s < segX2 / 2; s++) {
      const end = b.readUInt16BE(ends + s * 2),
        start = b.readUInt16BE(starts + s * 2);
      const delta = b.readInt16BE(deltas + s * 2),
        rangeOff = b.readUInt16BE(ranges + s * 2);
      for (let c = start; c <= end && c !== 0xffff; c++) {
        let gid;
        if (rangeOff === 0) gid = (c + delta) & 0xffff;
        else {
          const gp = ranges + s * 2 + rangeOff + (c - start) * 2;
          gid = b.readUInt16BE(gp);
          if (gid !== 0) gid = (gid + delta) & 0xffff;
        }
        if (gid) map.set(c, gid);
      }
    }
  }
  return map;
}

function parseHmtx(b, numberOfHMetrics) {
  return (gid) => b.readUInt16BE(4 * Math.min(gid, numberOfHMetrics - 1));
}

function parseFvar(b) {
  if (!b) return [];
  const axesOff = b.readUInt16BE(4),
    axisCount = b.readUInt16BE(8),
    axisSize = b.readUInt16BE(10);
  const axes = [];
  for (let i = 0; i < axisCount; i++) {
    const p = axesOff + i * axisSize;
    const fixed = (o) => b.readInt32BE(o) / 65536;
    axes.push({ tag: b.toString('latin1', p, p + 4), min: fixed(p + 4), default: fixed(p + 8), max: fixed(p + 12) });
  }
  return axes;
}

function parseName(b, id) {
  const count = b.readUInt16BE(2),
    strOff = b.readUInt16BE(4);
  for (let i = 0; i < count; i++) {
    const p = 6 + i * 12;
    const platform = b.readUInt16BE(p),
      nameId = b.readUInt16BE(p + 6);
    const len = b.readUInt16BE(p + 8),
      off = b.readUInt16BE(p + 10);
    if (nameId !== id) continue;
    const raw = b.subarray(strOff + off, strOff + off + len);
    if (platform === 3 || platform === 0) {
      let s = '';
      for (let j = 0; j + 1 < raw.length; j += 2) s += String.fromCharCode(raw.readUInt16BE(j));
      return s;
    }
    return raw.toString('latin1');
  }
  return null;
}

function parseFeatures(b) {
  if (!b) return [];
  const flOff = b.readUInt16BE(6);
  const count = b.readUInt16BE(flOff);
  const tags = new Set();
  for (let i = 0; i < count; i++) tags.add(b.toString('latin1', flOff + 2 + i * 6, flOff + 6 + i * 6));
  return [...tags].sort();
}

function describeCoverage(cps) {
  const has = (lo, hi) => cps.filter((c) => c >= lo && c <= hi).length;
  return {
    total: cps.length,
    basicLatin: has(0x20, 0x7e),
    latin1Sup: has(0xa0, 0xff),
    latinExtA: has(0x100, 0x17f),
    latinExtB: has(0x180, 0x24f),
    greekCyrillic: has(0x370, 0x52f),
    punctuation: has(0x2000, 0x206f),
    other: cps.filter((c) => !(c <= 0x24f || (c >= 0x370 && c <= 0x52f) || (c >= 0x2000 && c <= 0x206f))).length,
  };
}

const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
const pct = (n) => `${round(n * 100, 2)}%`;

const results = [];
for (const name of readdirSync(FONT_DIR)
  .filter((f) => f.endsWith('.woff2'))
  .sort()) {
  const file = join(FONT_DIR.pathname.replace(/^\/([A-Za-z]:)/, '$1'), name);
  const font = parseWoff2(file);
  const head = parseHead(font.data.head);
  const hhea = parseHhea(font.data.hhea);
  const os2 = parseOS2(font.data['OS/2']);
  const cmap = parseCmap(font.data.cmap);
  const cps = [...cmap.keys()].sort((a, b) => a - b);
  const advance = font.data.hmtx ? parseHmtx(font.data.hmtx, hhea.numberOfHMetrics) : null;

  // Weighted average Latin width (Capsize method); falls back to OS/2 xAvgCharWidth if hmtx is transformed.
  let xWidthAvg = os2.xAvgCharWidth;
  if (advance) {
    let sum = 0,
      weight = 0;
    for (const [ch, w] of Object.entries(WEIGHTS)) {
      const gid = cmap.get(ch.codePointAt(0));
      if (gid !== undefined) {
        sum += advance(gid) * w;
        weight += w;
      }
    }
    if (weight) xWidthAvg = sum / weight;
  }

  const family = parseName(font.data.name, 16) ?? parseName(font.data.name, 1);
  const fallbackName = /mono/i.test(name) ? 'Courier New' : /serif/i.test(name) ? 'Georgia' : 'Arial';
  const fb = FALLBACKS[fallbackName];
  const sizeAdjust = xWidthAvg / head.unitsPerEm / (fb.xWidthAvg / fb.unitsPerEm);
  // Use hhea metrics (what browsers use on macOS/Linux; Windows uses win* unless USE_TYPO_METRICS is set).
  const useTypo = (os2.fsSelection & 0x80) !== 0;
  const asc = useTypo ? os2.typoAscender : hhea.ascender;
  const desc = useTypo ? os2.typoDescender : hhea.descender;
  const gap = useTypo ? os2.typoLineGap : hhea.lineGap;

  results.push({
    file: name,
    family,
    version: parseName(font.data.name, 5),
    bytes: font.bytes,
    gzipBytes: gzipSync(readFileSync(file)).length,
    sfntBytes: font.totalSfntSize,
    unitsPerEm: head.unitsPerEm,
    axes: parseFvar(font.data.fvar),
    coverage: describeCoverage(cps),
    features: parseFeatures(font.data.GSUB),
    tables: font.tables.map((t) => t.tag),
    metrics: {
      ascender: asc,
      descender: desc,
      lineGap: gap,
      useTypoMetrics: useTypo,
      xHeight: os2.xHeight,
      capHeight: os2.capHeight,
      xWidthAvg: round(xWidthAvg, 1),
    },
    fallback: {
      font: fallbackName,
      sizeAdjust: pct(sizeAdjust),
      ascentOverride: pct(asc / head.unitsPerEm / sizeAdjust),
      descentOverride: pct(Math.abs(desc) / head.unitsPerEm / sizeAdjust),
      lineGapOverride: pct(gap / head.unitsPerEm / sizeAdjust),
    },
  });
}

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(results, null, 2));
} else {
  const kb = (n) => `${round(n / 1024, 1)} KB`;
  let total = 0;
  for (const r of results) {
    total += r.bytes;
    console.log(`\n${r.file}  (${r.family}, ${r.version})`);
    console.log(`  size: ${kb(r.bytes)} woff2 (${r.bytes} B) · uncompressed sfnt ${kb(r.sfntBytes)}`);
    console.log(`  axes: ${r.axes.map((a) => `${a.tag} ${a.min}–${a.max}`).join(', ') || 'none (static)'}`);
    console.log(`  coverage: ${JSON.stringify(r.coverage)}`);
    console.log(`  GSUB features: ${r.features.join(' ') || 'none'}`);
    console.log(`  metrics: ${JSON.stringify(r.metrics)} upm=${r.unitsPerEm}`);
    console.log(
      `  fallback (${r.fallback.font}): size-adjust ${r.fallback.sizeAdjust}; ascent-override ${r.fallback.ascentOverride}; descent-override ${r.fallback.descentOverride}; line-gap-override ${r.fallback.lineGapOverride}`,
    );
  }
  console.log(`\nTOTAL: ${kb(total)} (${total} B) across ${results.length} files`);
}
