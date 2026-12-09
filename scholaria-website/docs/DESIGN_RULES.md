# Design rules

These are the rules the site follows. New work should follow them too, so the site stays consistent. Tokens live in `src/styles/tokens.css`.

## Brand

| Role            | Colour                     | Token / usage                                                                   |
| --------------- | -------------------------- | ------------------------------------------------------------------------------- |
| Primary         | `#9211A7` purple           | `--acc`: primary buttons, links, the "?" in the hero, focus ring on light skies |
| Secondary       | `#4E9A2A` leaf green       | The Sparks chip icon (`#spk` symbol)                                            |
| Secondary, dark | `#8FD35A` light leaf green | `--leaf`: altimeter marker, focus ring on dark skies, hunt chip                 |
| Page (light)    | `#FAF9FA`                  | `--page`: solid cards on the sky                                                |
| Page (dark)     | `#000000`                  | Final night sky stop                                                            |

- **Wordmark:** the header uses the text wordmark **scholaria** (Unbounded 600, tight tracking) with **EDUZONE** in small spaced capitals. Do not replace it with the PNG logo.
- **Mascot:** Eddie the owl is for the mobile app only. Do not use him on the website.
- **Sparks** (the hidden hunt items) are **yellow lights**. Only the nav chip is green.

## Typography

There are exactly **three** font families, all free under the SIL Open Font License and loaded from Google Fonts:

| Token    | Family           | Use                                                                      |
| -------- | ---------------- | ------------------------------------------------------------------------ |
| `--disp` | Unbounded        | Display: H1/H2/H3, wordmark, card titles                                 |
| `--body` | Nunito           | All body text, UI labels, buttons, quotes, card copy                     |
| `--ser`  | Instrument Serif | Italic accent words inside headlines (`<em>`) and the hero sub-line only |

Rules:

- Build hierarchy with **weight and colour contrast**, not more typefaces: body text is Nunito 600, emphasis and UI are 700–800, and supporting text uses `--ink2`.
- Do **not** set Instrument Serif on body text, cards or quotes. Readability tests showed it reads poorly at small sizes.
- Numbers in counters, chips and the altimeter use `font-variant-numeric: tabular-nums`.
- Headings use `clamp()` so they scale smoothly. H2 is `clamp(32px, 4.6vw, 54px)`.
- Minimum body size is 15px on mobile and 16px on desktop. Testimonial text is 16.5px with line-height 1.65.

## Colour on the sky

The background changes from light to dark as you scroll, so text colours on the sky are **never hard-coded**:

| Token      | Meaning                                            |
| ---------- | -------------------------------------------------- |
| `--ink`    | Main text; navy on light skies, near-white on dark |
| `--ink2`   | Secondary text (74–78 % opacity of `--ink`)        |
| `--glass`  | Translucent surface fill                           |
| `--gline`  | Translucent borders and rails                      |
| `--brandc` | Wordmark colour (purple → light lilac)             |
| `--focus`  | Focus outline (purple → leaf green)                |

Solid cards (pillars, programme cards, loop steps, sheet panels) use their own fixed dark text (`#14203F` / `#33405F`) on a light surface. Story cards are dark glass (`rgba(20,14,48,.58)`) with light text.

## Surfaces and shape

- **Glass** (`.glass`): translucent fill, 1px light border, 16px backdrop blur, soft shadow, 26px radius.
- **Solid cards:** 24–30px radius, white inner ring.
- **Pills and buttons:** fully rounded (`999px`).
- **Buttons:** `.btn.pri` is the primary purple with a moving light spot; `.btn.gl` is the glass secondary; `.btn.sm` is the compact size. Minimum height is 48px (44px for `.sm`) for touch.

## Motion

- Easing: `cubic-bezier(.2,.8,.2,1)` for UI and `cubic-bezier(.2,1.4,.4,1)` for playful overshoot.
- Idle motion is gentle: floating (`bob`, 6–7 s) and slow clouds.
- Pointer interactions (wind, tilt, magnetic buttons, idea field) are desktop enhancements. Touch devices get tap equivalents, and the cursor wisp is hidden on them.
- **Reduced motion:** when the visitor asks for it, all CSS animations and transitions are switched off and canvases reduce or stop their movement. Every new animation must respect this.

## Layout and breakpoints

| Width      | Behaviour                                                                                                                                                                                                                                                                                                                                                                              |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ≥ 1100px   | Full desktop; prism on the left-centre with labels along the rays                                                                                                                                                                                                                                                                                                                      |
| 760–1099px | Landscape tablet: prism lower and centred, labels kept clear of the altimeter. Upright (portrait) tablets use the stacked prism layout below                                                                                                                                                                                                                                           |
| ≤ 900px    | Programme cards stack; altimeter collapses to a thin rail                                                                                                                                                                                                                                                                                                                              |
| ≤ 780px    | Nav links hide; wordmark, Sparks and Enquire remain                                                                                                                                                                                                                                                                                                                                    |
| ≤ 760px    | Stacked prism: copy across the top with skill chips; the prism sits centred in the space below and glides down as the chips appear; rays fan evenly to the right edge. Flip cards stack                                                                                                                                                                                                |
| ≤ 640px    | Phones: sections size to their content (only the hero fills the screen); who-we-are cards, programme photos and testimonials become swipe rows; stats become compact rows; smaller islands with full-width buttons; the learning loop is a plain vertical list (no pinning); the prism sits under its copy; the altimeter is a slim edge line; toasts are compact and let taps through |
| ≤ 400px    | Header tightens (smaller wordmark and spark dots) so all three items fit                                                                                                                                                                                                                                                                                                               |

- Content width is capped at 1240px (`.wrap`). Side padding is `max(5vw, 16px)`, or `max(5vw, 112px)` on desktop to leave room for the altimeter.
- Never let content cause horizontal scrolling. Check at 390px, 768px, 1024px and 1440px.

## Imagery

- Real programme photos and handwritten notes only; no stock imagery. Keep a light tilt (`--r`) on story cards.
- Format: WebP, about 1600px on the long edge, under 200 KB each. Always set `width`, `height` and descriptive `alt` text. Malayalam notes have the original text in an `sr-only` block plus an English translation.
- Children's photos need parental consent before publishing.

## Accessibility

- Keep text contrast at WCAG AA (4.5:1 for body text) on every sky stop.
- Every control is keyboard reachable with a visible `:focus-visible` outline. A skip link leads to `#main`.
- Decorative graphics are `aria-hidden`. Anything shown only on canvas has a text alternative.
- Dialogs (the programme page) move focus in, close on Escape, and return focus to the button that opened them.
