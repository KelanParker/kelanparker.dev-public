# kelanparker.dev

My portfolio. It shows five projects as full case studies, explains how I work, and loads as plain static pages with no UI framework.

![The home page](docs/home.jpg)

|          |                                                |
| -------- | ---------------------------------------------- |
| Website  | https://kelanparker.dev                        |
| Built by | [Kelan Parker](https://github.com/KelanParker) |

## Features

- **Case studies**: every featured project has its own page with the brief, the approach and real screenshots.
- **Smooth, light motion**: a portrait with depth that follows the pointer, and work cards that stack as you scroll.
- **Accessible**: works with a keyboard, respects the "reduce motion" setting and is checked automatically with axe.
- **Fast by design**: static HTML, AVIF and WebP images, and only the scripts each section needs.
- **Locked down**: a strict content security policy and other security headers in `public/_headers`.

![Selected work](docs/work.jpg)

## Built with

|         |                                                       |
| ------- | ----------------------------------------------------- |
| Site    | [Astro 7](https://astro.build), TypeScript, plain CSS |
| Tests   | [Playwright](https://playwright.dev) and axe          |
| Hosting | [Cloudflare](https://www.cloudflare.com)              |

## Run it locally

You need Node.js 22.23.4 or newer.

```
npm install
npm run dev        # http://localhost:4321
npm run build      # finished site in dist/
npm run verify     # types, lint, formatting and all tests
```

## Folders

```
public/            images, fonts, icons and security headers
src/
  components/      sections, blocks and small UI parts
  data/            all text: projects, case studies, services, FAQ
  pages/           home, services, case studies, 404
  scripts/         one small module per interaction
  styles/          design tokens and shared styles
tests/             browser, accessibility and build tests
```

## Credits

Designed and built by Kelan Parker. Client names, artwork and photographs belong to their owners and may not be reused. Fonts are under the open licences in `public/fonts/`.
