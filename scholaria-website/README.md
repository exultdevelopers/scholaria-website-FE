# Scholaria Eduzone website

The marketing website for [scholariaeduzone.com](https://scholariaeduzone.com). As you scroll, the page climbs from dawn to a night sky. Clouds react to the pointer like wind, and the page includes three programme pages, a curiosity hunt and an enquiry form that opens email or WhatsApp.

It is a static site: plain HTML, CSS and JavaScript (ES modules), bundled with [Vite](https://vite.dev). It has no framework, no backend and no runtime dependencies.

## Requirements

- Node.js 18 or newer
- npm

## Getting started

```bash
npm install
npm run dev        # http://localhost:5050 with hot reload
```

## Scripts

| Command                | What it does                             |
| ---------------------- | ---------------------------------------- |
| `npm run dev`          | Development server on port 5050          |
| `npm run build`        | Production build into `dist/`            |
| `npm run preview`      | Serves the production build on port 4050 |
| `npm run format`       | Formats every file with Prettier         |
| `npm run format:check` | Fails if any file is not formatted       |

## Project structure

```
scholaria-website/
├── index.html                 Page markup, SVG symbol library, SEO and social tags
├── public/                    Copied to the site root as-is (stable URLs)
│   ├── favicon.svg, apple-touch-icon.png, og.png
│   └── robots.txt, sitemap.xml
├── src/
│   ├── main.js                Entry point: sets up sections and runs the animation loop
│   ├── config.js              Contact details (email, WhatsApp, site name)
│   ├── state.js               Shared runtime state (viewport, pointer, sky progress)
│   ├── data/
│   │   ├── content.js         Programmes, skills, quotes, FAQ, facts, badges
│   │   ├── illustrations.js   Inline SVG artwork used by templates
│   │   └── sky.js             The eight sky colour stops and altitudes
│   ├── sky/
│   │   ├── skyCanvas.js       Background canvas: gradient, clouds, stars, stardust
│   │   ├── theme.js           Re-colours the interface to match the sky
│   │   └── progress.js        Maps scroll position to sky progress (0–7)
│   ├── components/            One module per section or feature
│   ├── lib/                   Small helpers (DOM, maths, pointer, effects)
│   ├── styles/
│   │   ├── main.css           Imports everything below, in order
│   │   ├── tokens.css         Design tokens (colours, fonts)
│   │   ├── base.css           Reset, type, layout, buttons, motion
│   │   └── sections/          One stylesheet per section
│   └── assets/images/         Photos and handwritten notes (hashed at build)
└── docs/
    ├── DEVELOPER_GUIDE.md     How the code works and how to change it
    └── DESIGN_RULES.md        Colours, type, components, accessibility
```

## Common edits

| To change…                             | Edit                                                   |
| -------------------------------------- | ------------------------------------------------------ |
| Email, WhatsApp number                 | `src/config.js`, and the contact links in `index.html` |
| Programme text, photos, skills, quotes | `src/data/content.js`                                  |
| Headings, testimonials, contact cards  | `index.html`                                           |
| Colours or fonts                       | `src/styles/tokens.css` (see `docs/DESIGN_RULES.md`)   |

## Deployment

Run `npm run build` and upload the contents of `dist/` to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages, or shared hosting). No server-side code is needed. The site expects to be served from the domain root.

## Before going live

- Confirm the WhatsApp number (`918921565598`) in `src/config.js` and `index.html`.
- Confirm that parents have consented to the children's photos being published.
- Update `og.png` (the link-preview image) if the hero design changes.
