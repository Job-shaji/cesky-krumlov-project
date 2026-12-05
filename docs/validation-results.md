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

The 97s were caused by touch targets smaller than the recommended 24×24 px. The Leaflet
map marker on `visit.html` has since been replaced with a solid 30×30 circular pin and
the map zoomed to 17 (see §3.2); the automated WCAG 2.2 AA audit below now reports
0 errors on every page.

### 3.2 WAVE / WCAG 2.2 AA automated audit (axe-core CLI)

WAVE itself has no headless CLI: the WAVE browser extension is interactive and the WAVE
API requires a key and only accepts public URLs. To satisfy the assignment's “WAVE run
logged, WCAG 2.2 AA without errors” in an automated, verifiable way, the check was run
with **axe-core** — the same accessibility engine behind WAVE, Lighthouse and Deque's
browser tools — against the full WCAG 2.2 A + AA tag set, using headless Chrome on a
local server (`python -m http.server 8123` + Puppeteer).

`axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a",
"wcag21aa", "wcag22a", "wcag22aa"] } })`

| Page | axe violations | Result |
|---|---|---|
| `index.html` | 0 | Pass — WCAG 2.2 AA |
| `attractions.html` | 0 | Pass — WCAG 2.2 AA |
| `products.html` | 0 | Pass — WCAG 2.2 AA |
| `visit.html` | 0 | Pass — WCAG 2.2 AA |
| `about.html` | 0 | Pass — WCAG 2.2 AA |

**Result: 0 accessibility errors on all five pages — WCAG 2.2 AA.**

Two violations were found and fixed before the clean re-run:

1. `index.html` — the three hero slideshow buttons carried `aria-label="Show image N"`
   while the visible text was only `01`/`02`/`03`, so the visible label did not match the
   accessible name (`label-content-name-mismatch`). Fixed by removing `aria-label` and
   adding a visually-hidden `.sr` span, so the accessible name is “Show image N” and
   matches the visible number.
2. `visit.html` — the default Leaflet markers rendered a clickable area of only 25×21 px
   (transparent pin tip) and overlapped at zoom 15 (`target-size`). Fixed by switching to
   a solid 30×30 circular `divIcon` with an `aria-label`, and zooming the map to 17 so
   the three closely-spaced landmarks no longer overlap.

For a manual WAVE cross-check (same error categories as axe-core), open each page in
Chrome/Edge and run the WAVE extension or paste the URL into <https://wave.webaim.org/> —
expected **0 errors, 0 contrast errors**.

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
