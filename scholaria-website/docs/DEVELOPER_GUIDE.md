# Developer guide

This guide explains how the site works and where to make changes. For colours, type and component rules, see [DESIGN_RULES.md](DESIGN_RULES.md).

## 1. The big picture

The page is one long scroll through eight sections. Each section has a `data-alt` attribute and matches one **sky stop**:

| Stop | Section id | Altitude | Content                                 |
| ---- | ---------- | -------- | --------------------------------------- |
| 0    | `#a0`      | 0 m      | Hero: "Curious?"                        |
| 1    | `#a1`      | 500 m    | Who we are (flip cards)                 |
| 2    | `#a2`      | 1.2 km   | Stats                                   |
| 3    | `#a3`      | 2 km     | Programmes (islands; open detail pages) |
| 4    | `#a4`      | 3.5 km   | Learning loop (pinned, sideways scroll) |
| 5    | `#a5`      | 5 km     | Stories (photos and testimonials)       |
| 6    | `#a6`      | 8 km     | Prism (pinned, scroll-stepped)          |
| 7    | `#a7`      | ∞        | Contact and enquiry form                |

The **sky progress** is a number from 0 to 7: the index of the section you are in plus how far through it you are. Almost everything visual is driven by this number.

## 2. Start-up sequence (`src/main.js`)

1. `trackPointer()` starts listening to the pointer.
2. Each component is created. Components that render content from `src/data/content.js` do it now: pillars, quests, the learning loop, the prism labels and the hero letters.
3. `initReveal()` splits `.rv` headings into words and sets up the count-up numbers.
4. `runPreloader()` paints five cloud sprites and waits up to 2.5 s for web fonts.
5. `measure()` reads the window and section sizes, then `skyCanvas.seed()` scatters clouds and stars.
6. The animation loop starts, and 450 ms later the preloader fades away.

## 3. The animation loop

The site has **one** `requestAnimationFrame` loop (`frame()` in `main.js`). No component starts its own loop. Each frame:

1. `dt` = time since the last frame, in 60 fps frames, capped at 3. All motion is multiplied by `dt`, so it runs at the same speed on 60 Hz and 120 Hz screens.
2. `sky.progress` eases towards `scrollProgress()`.
3. When the progress has moved by at least 0.002, `applyTheme()` re-colours the CSS variables and `altimeter.update()` moves the marker.
4. Each module's `draw` or `update` runs: sky canvas, hero letters, idea field, learning loop, prism, cursor wisp and badges.

Modules skip their work when they are off screen. For example, the hero returns early once you have scrolled past it, and the prism only draws while it is visible.

## 4. Shared state (`src/state.js`)

| Object     | Written by       | Holds                                                       |
| ---------- | ---------------- | ----------------------------------------------------------- |
| `viewport` | `main.js`        | Window width and height                                     |
| `pointer`  | `lib/pointer.js` | Position, smoothed velocity, `activeFrames`, total `travel` |
| `sky`      | `main.js`        | `progress` (0–7) and `time` (frame clock for idle motion)   |

Every object has exactly one writer. Other modules only read it.

## 5. Modules

### Sky (`src/sky/`)

- **skyCanvas.js** draws the fixed background canvas:
  - the sky gradient, sampled from `data/sky.js`;
  - stars, which fade in from progress 4.4;
  - clouds, drawn on a half-resolution layer and tinted in one pass, pushed by pointer velocity ("wind") and stretched when they move fast;
  - stardust behind the pointer after dusk, and occasional shooting stars at night.
- **theme.js** works out how dark the middle of the sky is and blends `--ink`, `--ink2`, `--glass`, `--gline`, `--brandc` and `--focus`. This keeps text readable on every sky colour. Never hard-code text colours on sky backgrounds; use these variables.
- **progress.js** measures section positions, converts scroll position to progress, and scrolls to a stop (used by the altimeter).

### Components (`src/components/`)

| Module              | What it does                                                                                                                                                                                                                                                                |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `heroWord.js`       | Splits "Curious?" into letters with spring physics. Letters get bolder near the pointer (variable font weight). The SVG "?" stroke follows through `--qw`.                                                                                                                  |
| `ideaField.js`      | Faint learning symbols behind the hero. Near the pointer they light up and link with lines; a tap sends a ripple; when idle, small constellations light up.                                                                                                                 |
| `pillars.js`        | Renders the three flip cards. A click toggles `aria-pressed`, and CSS flips the card.                                                                                                                                                                                       |
| `quests.js`         | Renders the programme islands. A click calls `programmeSheet.open(index)`.                                                                                                                                                                                                  |
| `programmeSheet.js` | Full-screen programme page with a "cloud wipe" transition. Escape closes it, and focus returns to the opener.                                                                                                                                                               |
| `learningLoop.js`   | Pinned section (`height: 340vh`, sticky inner). Scroll moves the track sideways and highlights one step. On phones (≤ 640px) it does nothing; CSS shows a vertical list instead.                                                                                            |
| `prism.js`          | Pinned section. Scroll step 0 shows a beam of children's words; step 1 splits it into seven skill rays with labels. Portrait screens use `stackedGeometry()` (prism under the copy; the matching CSS query shows chips instead of labels); landscape uses `wideGeometry()`. |
| `curiosityHunt.js`  | Seven `.spark` buttons, a counter chip and badges (Cloud Chaser, Wind Maker, Night Owl, Star Scholar).                                                                                                                                                                      |
| `toasts.js`         | Bottom-left notifications.                                                                                                                                                                                                                                                  |
| `enquiryForm.js`    | Validates name and phone, then opens a `mailto:` link inside the click (see section 6). Also handles WhatsApp.                                                                                                                                                              |
| `altimeter.js`      | The right-hand altitude rail. It replaces the browser scrollbar, which is hidden in `base.css`.                                                                                                                                                                             |
| `reveal.js`         | Word-by-word fade-in for `.rv` headings, and count-up for `.cnt[data-to]`.                                                                                                                                                                                                  |
| `pointerEffects.js` | Desktop-only cursor wisp (labels from `data-cursor`), card tilt (`.tilt`) and magnetic buttons (`.mag`).                                                                                                                                                                    |
| `preloader.js`      | "Counting clouds… %" screen.                                                                                                                                                                                                                                                |

## 6. Enquiry form: why it works this way

The site has no backend, so enquiries go out through the visitor's own apps:

- **Launch enquiry** builds a `mailto:` URL with the subject and body filled in, then clicks a temporary link **synchronously inside the submit event**. Browsers block `mailto:` navigation that happens later, for example after a `setTimeout` or `await`.
- Some devices have no email app, so the form also shows **Open in Gmail** (a Gmail compose link) and **Copy message** (clipboard).
- **WhatsApp** opens `wa.me/<number>?text=…` with the same message.
- Every message ends with `SOURCE_NOTE` from `config.js`, so the team knows it came from the website.

To collect enquiries on a server instead, replace the `submit` handler in `enquiryForm.js` with a `fetch()` to your endpoint (for example Formspree or a serverless function), and keep the WhatsApp option.

## 7. Content editing

- **Programmes:** edit `PROGRAMMES` in `src/data/content.js`. `skills` and `quotes` hold indexes into `SKILLS` and `QUOTES`. To add a photo, put it in `src/assets/images/`, import it at the top of `content.js`, and reference the import. Vite fingerprints the file at build time.
- **Island icons:** these are `<symbol>` elements in the hidden SVG at the top of `index.html` (`#o-seed`, `#o-comp`, `#o-kite`).
- **Spark facts:** edit `SPARK_FACTS`. The order matches the order of `.spark` buttons in the page.
- **Testimonials and contact cards:** edit `index.html` directly. Images there use `/src/assets/...` paths, which Vite rewrites at build time.
- **Adding a section:** if the section should change the sky, it needs `data-alt`, plus a matching entry in `SKY_STOPS` and `ALTITUDES` in `data/sky.js`. Keep the number of sections and stops equal.

## 8. Accessibility and performance rules

- Honour `prefersReducedMotion` (from `lib/utils.js`) in every new animation, and add CSS under the `prefers-reduced-motion` block in `base.css`.
- Decorative canvases and SVGs get `aria-hidden="true"`. Content drawn on canvas also needs a text alternative; see the sr-only `#pskills` list for the prism.
- Interactive elements must be real `<button>` or `<a>` elements with visible focus. `:focus-visible` uses `--focus`.
- Keep canvas drawing inside the single frame loop, skip work when off screen, and cap the device pixel ratio at 1.5, as the existing modules do.
- Only touch the DOM in the frame loop when a value has changed (see `placeLabels()` in `prism.js`).

## 9. Code style

- ES modules; one feature per file. Factory functions (`createX()`) return the small API that `main.js` needs.
- Formatting is enforced by Prettier (`npm run format`). `.editorconfig` sets UTF-8, LF line endings and two-space indents.
- Class names in CSS are short and section-scoped. Each section stylesheet starts with a comment saying what it styles.
- No inline styles, except per-instance values that differ by item (spark positions, card tilt `--r`, colours from data).

## 10. Browser support

Current versions of Chrome, Edge, Safari and Firefox, on desktop, Android and iOS. Some features degrade gracefully: `backdrop-filter`, `color-mix()`, `text-wrap` and Web Audio (the spark chime) are nice-to-haves.
