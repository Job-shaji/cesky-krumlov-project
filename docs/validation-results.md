# Validation & testing results

Recorded **2026-12-05** for the Český Krumlov student project. Every result below was
produced by running the real tool against the current source, not estimated.

## 1. HTML validation — W3C Markup Validator (Nu)

Validator: <https://validator.w3.org/nu/> (`?out=json`).

| Page | Errors | Warnings |
|---|---|---|
| `index.html` | 0 | 0 |
| `attractions.html` | 0 | 0 |
| `products.html` | 0 | 0 |
| `visit.html` | 0 | 0 |
| `about.html` | 0 | 0 |

**Result: valid HTML5 — 0 errors and 0 warnings on all five pages.**

Fixes applied to reach a clean pass:

- Two missing spaces between image attributes (`loading="lazy" width`).
- The lightbox `<img>` now carries a transparent placeholder `src`.
- Footer headings changed `h4` → `h3` (removes heading-level skips); CSS rule
  `footer h4` updated to `footer h3`.
- Added a visually-hidden `h2` above the card grids on Attractions and Local products.
- Added `role="group"` to the carousel dots, and changed the category tiles and the
  quote/stats blocks from `<article>`/`<section>` to `<div>` where no heading is used.

## 2. CSS validation — W3C CSS Validator

Validator: <https://jigsaw.w3.org/css-validator/> (profile `css3svg`).

| File | Errors | Warnings |
|---|---|---|
| `css/style.css` | 0 | 12* |
| `css/fonts.css` | 0 | 0 |

**Result: valid CSS3 — 0 errors.**

\* The 12 notes are the validator stating that CSS custom properties (`var(--…)`)
are not statically checked — not actual issues.

## 3. Accessibility

### 3.1 Lighthouse accessibility (axe-core engine)

Full crawl of every page:

| Page | Mobile | Desktop |
|---|---|---|
| index | 100 | 100 |
| attractions | 100 | 97 |
| products | 100 | 100 |
| visit | 97 | 97 |
| about | 100 | 100 |

The two 97s are a single item: the Leaflet map marker image is smaller than the
recommended 24×24 px touch target. It is a third-party map marker, not a real control,
so it is left as-is.

### 3.2 WAVE (WebAIM)

WAVE — the specific tool the assignment names — requires the WAVE browser extension or a
WAVE API key, so it cannot be run headlessly in this environment. To record it manually:

1. Serve or publish the site, then open each page in Chrome/Edge.
2. Run the WAVE extension, or paste the URL into <https://wave.webaim.org/>.
3. Copy the results into the table below (target: **0 errors, 0 contrast errors**).

| Page | WAVE errors | Contrast errors | Notes |
|---|---|---|---|
| `index.html` |  |  |  |
| `attractions.html` |  |  |  |
| `products.html` |  |  |  |
| `visit.html` |  |  |  |
| `about.html` |  |  |  |

## 4. Lighthouse — performance, accessibility, best practices, SEO

Run on a local server (`python -m http.server 8123`) with the installed Google Chrome,
desktop and mobile emulation (`--preset`).

| Page | Preset | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|---|
| index | mobile | 49 | 100 | 100 | 100 |
| index | desktop | 66 | 100 | 100 | 100 |
| attractions | mobile | 88 | 100 | 100 | 100 |
| attractions | desktop | 68 | 97 | 100 | 100 |
| products | mobile | 89 | 100 | 100 | 100 |
| products | desktop | 100 | 100 | 100 | 100 |
| visit | mobile | 83 | 97 | 96 | 100 |
| visit | desktop | 97 | 97 | 100 | 100 |
| about | mobile | 99 | 100 | 100 | 100 |
| about | desktop | 100 | 100 | 100 | 100 |

### Notes

- The **home page** carries the heaviest client-side work (Three.js ambient layer,
  swipeable card stack, scroll motion, hero slideshow), so its Performance score is the
  lowest. Content-only pages (`products`, `about`) reach 100.
- Lighthouse's raw LCP/TTI figures are inflated by the always-running animation loops;
  the category scores above are the reliable headline numbers.
- Performance scores vary ±5 points between runs (network/CPU noise).
- **Fixed during this pass:** a missing `favicon.ico` (404) was resolved by adding
  `favicon.svg`, which also raised Best practices from 96 to 100 on most pages.

### Remaining opportunities (not blocking)

- The Bootstrap, Three.js, Motion and Leaflet scripts load from a CDN and are
  render-blocking; self-hosting or deferring them would lift the home page Performance.
- Leaflet marker touch-target size (see §3.1).

## 5. Reproduce

```bash
# HTML
node tools/validate-html.mjs
# CSS
node tools/validate-css.mjs
# Lighthouse (one page, desktop; drop --preset=desktop for mobile)
python3 -m http.server 8123 &
npx --yes lighthouse http://127.0.0.1:8123/index.html --preset=desktop \
  --output=json --output-path=lh-index.json
```
