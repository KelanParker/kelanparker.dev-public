# Fonts (D3, approved 2026-12-07)

Official WOFF2 files, unmodified, as downloaded. All are licensed under the SIL Open Font License 1.1 (licence texts in this folder).

| File (served) | Family | Version | Official source | SHA-256 |
|---|---|---|---|---|
| `geist-variable.woff2` | Geist (variable, wght 100–900) | 1.900 | npm package [`geist@1.9.2`](https://www.npmjs.com/package/geist) published by Vercel (`vercel-release-bot`), repository [vercel/geist-font](https://github.com/vercel/geist-font), file `dist/fonts/geist-sans/Geist-Variable.woff2` | `3626eba547294501c8a4d662c7d9ea3b49734409a4c5a1ccf12fa86429b1687e` |
| `geist-mono-variable.woff2` | Geist Mono (variable, wght 100–900) | 1.900 | same package, `dist/fonts/geist-mono/GeistMono-Variable.woff2` | `5d93ee62680bbec1abc5405c2658311f9396f6f9a821ef8551ec463887e600d4` |
| `instrument-serif-italic.woff2` | Instrument Serif Italic (static 400) | 1.000 | [Instrument/instrument-serif](https://github.com/Instrument/instrument-serif) at commit `65c0ef225f386a3c7e87570a4aa9cc0262c2fd81`, `fonts/webfonts/InstrumentSerif-Italic.woff2` | `4f7aacc18d491dea8778bbc591db87b9455625899ed5f913957e7fd82604c294` |

Licences: `OFL-Geist.txt` (Copyright 2023 Vercel, in collaboration with basement.studio), `OFL-InstrumentSerif.txt` (Copyright 2022 The Instrument Serif Project Authors).

## Measurements (`npm run fonts:measure`)

| File | WOFF2 | Uncompressed | Glyph coverage (codepoints) | Notes |
|---|---|---|---|---|
| Geist | **67.9 KB** (69,488 B) | 165.7 KB | 728 total: Basic Latin 95, Latin-1 95, Latin Ext-A 117, Ext-B 19, **Greek/Cyrillic 139**, punctuation 20, other 243 | Preloaded (LCP font) |
| Geist Mono | **69.5 KB** (71,212 B) | 168.2 KB | 889 total: Latin as above, **Greek/Cyrillic 139**, **other 406** (box drawing, arrows, symbols) | Loaded on use |
| Instrument Serif Italic | **27.4 KB** (28,096 B) | 69.9 KB | 333 total, Latin only | Loaded on use |
| **Total** | **164.8 KB** (168,796 B) | | | Original estimate was ≤ 120 KB |

**Subsetting status: not yet done.** The files are served exactly as published. Subsetting Geist and Geist Mono to Latin + Latin Extended would remove the Greek/Cyrillic and symbol glyphs, which the site doesn't use. It needs a subsetting tool, which isn't an approved dependency yet, so it's a decision at the Phase 1 gate (see `docs/CHANGELOG.md`).

## Fallback metric overrides (used in `src/styles/fonts.css`)

Starting values were computed from the font tables (`npm run fonts:measure`). `size-adjust` was then calibrated against real rendering in Chromium on Windows, separately for regular and bold weights, because Geist widens faster with weight than Arial does. `ascent-override` and `descent-override` are the font metric divided by `size-adjust`.

| Font (weights) | Fallback | size-adjust | ascent-override | descent-override | Width match after calibration |
|---|---|---|---|---|---|
| Geist (100–500) | Arial | 103% | 97.57% | 28.64% | 400: 0.999 |
| Geist (600–900) | Arial Bold | 101% | 99.5% | 29.21% | 600: 1.002 |
| Geist Mono | Courier New | 99.98% | 100.52% | 29.5% | 1.000 |
| Instrument Serif Italic | Georgia Italic | 78% | 126.92% | 39.74% | 1.002 |

Result: layout shift (CLS) on `/styleguide` under throttled font loading is **0.0018**. It was 0.256 before calibration and before switching the text measure from `ch` to `em`. Checked by `tests/fonts.spec.ts`.

## Rebuild fonts (R-1, approved 2026-12-08)

Official Google Fonts **Latin subsets**, unmodified, from the Fontsource packages (fetched with `npm pack`; nothing was installed and `package.json` is unchanged). Latin only: U+0000–00FF plus common punctuation and symbols, so no subsetting tool was needed. All are SIL Open Font License 1.1.

| File (served) | Family | Source | SHA-256 |
|---|---|---|---|
| `inter-latin-variable.woff2` (48.3 KB) | Inter 4.001 (variable, wght 100–900) | [`@fontsource-variable/inter@5.3.1`](https://www.npmjs.com/package/@fontsource-variable/inter), `files/inter-latin-wght-normal.woff2` | `3100e775e8616cd2611beecfa23a4263d7037586789b43f035236a2e6fbd4c62` |
| `spline-sans-mono-latin-variable.woff2` (36.5 KB) | Spline Sans Mono 1.004 (variable, wght 300–700) | [`@fontsource-variable/spline-sans-mono@5.3.1`](https://www.npmjs.com/package/@fontsource-variable/spline-sans-mono), `files/spline-sans-mono-latin-wght-normal.woff2` | `46b7dcafe3e51dbe87be1bafaac3fed7646db1fe0a146647a6ffce3699f2752d` |
| `big-shoulders-latin-variable.woff2` (36.5 KB) | Big Shoulders 2.002 (variable, wght 100–900) | [`@fontsource-variable/big-shoulders@5.3.1`](https://www.npmjs.com/package/@fontsource-variable/big-shoulders), `files/big-shoulders-latin-wght-normal.woff2` | `b0cb3d2f6c96bce799a1f8d9f67eae447d84e2da14d592de186f2ede1c038d50` |

Licences: `OFL-Inter.txt` (Copyright 2016 The Inter Project Authors), `OFL-SplineSansMono.txt` (Copyright 2022 The Spline Sans Mono Project Authors), `OFL-BigShoulders.txt` (Copyright 2019 The Big Shoulders Project Authors).

Total: **121 KB**. Only the homepage preloads them (Big Shoulders and Inter); other pages don't download them until a rebuilt section uses them. Fallback overrides (`npm run fonts:measure`): Inter → Arial 106.59% / 90.89% / 22.63% (weight 400), 109.1% / 88.8% / 22.11% (weight 500, measured in the browser); Spline Sans Mono → Courier New 99.98% / 96.37% / 23.65%. Big Shoulders → Impact 92.47% / 106.63% / 23.25%, matched in the browser at weight 800 (the absolutely positioned name can't move other content, but CLS counts its own movement). Mona Sans and Martian Mono aren't added (R-1).
