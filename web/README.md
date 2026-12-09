# Scholaria Eduzone website (React)

The redesigned scholariaeduzone.com, built section by section.

```bash
npm install
npm run dev      # local preview with hot reload
npm run build    # production build in dist/
```

## Stack
- **React 19 + Vite**
- **GSAP** (+ `@gsap/react`, ScrollTrigger, SplitText) for animation
- **Lenis** for smooth scrolling (wired to GSAP's ticker in `App.jsx`)
- **React Bits** components, copied into `src/components/reactbits/` (MIT + Commons Clause; fine to use on a site, not to resell):
  ClickSpark, RotatingText, SplitText, Noise
- **Motion** (needed by RotatingText)

## Where things are
- `src/content/site.js`: all text, photos and data. Placeholders are marked. Edit content here, not in components.
- `src/components/hero/`: the opening screen
  - `CuriousWord.jsx`: "Curious?", the lens cursor and the photo-filled letters
  - `IdeaField.jsx`: the background, a field of ideas that connect around the cursor
  - `Hero.jsx` / `Hero.css`: layout, paper, glows and the React Bits pieces

## Photos
The hero letters use the three photos on the current site (Sanity CDN). Add more in `PHOTOS` and pick which letter shows which photo, with its focus point and zoom, in `HERO_LETTERS`.
