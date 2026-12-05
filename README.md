# Český Krumlov – regional web presentation (version 3, editorial design)

> **Student project, used for teaching only.**
> Course: Internet Technologies – Client Side (Winter semester), Czech University of Life Sciences Prague (CZU).

## 1. Authors
| Name |
|---|
| SHAJI JOB |
| HEIDARI MEHDI |
| MD ABU SUFIAN |
| RUHA |

## 2. Project idea, purpose and mission
- **Idea and purpose** — a modern, responsive web presentation of **Český Krumlov** (South Bohemia, UNESCO site) that supports local development: it promotes tourism, local products and services, and the town's cultural and natural uniqueness.
- **Mission** — help visitors discover the town, stay longer and buy local.

## 3. Design and technologies
Warm editorial style: full-width photo slideshow, serif headings (Newsreader), clean text (Poppins), handwritten accents (Waterfall), calm colours with four switchable palettes (Cream, Rose, Sage, Midnight).
HTML5 + WAI-ARIA · CSS3 (Flex, Grid, variables) · vanilla JavaScript · Three.js (subtle ambient particles) · Leaflet/OpenStreetMap · GitHub Pages.
Fonts are self-hosted in `fonts/` (SIL Open Font Licence), so there are no external font requests. Latin and Latin-Extended subsets are mapped explicitly for consistent Czech glyphs and preloaded for first paint.
Motion is gentle: crossfading slideshow with zoom, fade-in text, "curtain" photo reveal, animated counters, sliding mobile menu. Entry transitions are tuned to finish sooner, and reduced-motion preferences are respected.
Responsive breakpoints: desktop (> 960 px), tablet (≤ 960 px), mobile (≤ 560 px).
This design is inspired by the editorial travel-blog style of the reference site; all code, text and layout here are original.

## 4. Folder structure
```
cesky-krumlov/
├── index.html · attractions.html · products.html · visit.html · about.html
├── css/fonts.css · css/style.css     (17 numbered sections)
├── js/main.js                        (9 numbered blocks)
├── js/three-fx.js                    (ambient WebGL layer)
├── fonts/                            self-hosted .woff2 files
├── images/                           your photos + CREDITS.md
├── robots.txt · sitemap.xml          (technical SEO)
├── tools/prepare-images.sh
└── README.md
```

## 5. Run locally
Open `index.html`, or run `python3 -m http.server 8000` and visit http://localhost:8000

## 6. Image files
To add or replace site images, put files in `images/` and use the matching file names in the HTML. See `images/CREDITS.md` for names and sizes. You can upload images through your repository's **Add file > Upload files** option.

Optional resize tool: `./tools/prepare-images.sh ~/Downloads/originals` (ImageMagick). Always credit author, licence and source.

## 7. Publish on GitHub
First time:
```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git init && git add . && git commit -m "Initial version" && git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/cesky-krumlov.git
git push -u origin main
```
Then **Settings > Pages**: Deploy from a branch, `main`, `/ (root)`. Site: `https://YOUR-USERNAME.github.io/cesky-krumlov/`.
Later: `git add . && git commit -m "What changed" && git push`.
Replace `YOUR-USER` in the canonical links of the five HTML files.

## 8. Part 1 — Project analysis and wireframes (10 b)
| Requirement | Status | Where |
|---|---|---|
| Prototype is the basis for the final project | ✅ | `Krumlov_Part1_Project_Analysis_and_Wireframes.docx` → PDF |
| Authors on the first page | ✅ | `index.html` footer |
| Project description, idea, purpose, mission | ✅ | README §2, `index.html`, `about.html` |
| Web structure (sitemap via card sorting) | ✅ | `sitemap.xml`, Part 1 document |
| Navigation storyboard (process diagram, flow) | ✅ | Part 1 document |
| Wireframes/mockups — 5 pages × 3 responsive levels | ✅ | Part 1 document |
| 3 Use Case diagrams | ✅ | Part 1 document |
| Not a single-page design (5 pages) | ✅ | `index`, `attractions`, `products`, `visit`, `about` |
| One complex PDF document | ✅ | Part 1 document exported to PDF |

## 9. Part 2 — Realisation (20 b)
| Requirement | Status | Where |
|---|---|---|
| Final project based on the prototype | ✅ | all five pages |
| PRD and DoD definition | ✅ | `about.html` |
| Fully responsive (mobile / tablet / desktop) | ✅ | `css/style.css` media queries |
| Accessible content (WCAG 2.2 AA, no errors) | 🎯 | WAI-ARIA throughout; verify with WAVE |
| HTML5 + WAI-ARIA | ✅ | all pages |
| Valid HTML5 and CSS3 | 🎯 | verify with W3C validator |
| Flex and/or Grid | ✅ | `css/style.css` |
| Fast pages + speed check | 🎯 | font preload + lazy images; run Lighthouse |
| Backend / AJAX preparation | ✅ | `js/main.js` contact form (async) |
| Third-party API preparation | ✅ | Leaflet map, Three.js (CDN) |
| Technical SEO | ✅ | `robots.txt`, `sitemap.xml`, canonical, meta description |
| PRD and DoD evaluation (testing protocol) | ✅ | `about.html` + README §10 |
| Authors on the first page | ✅ | `index.html` footer |
| Student notice in the header | ✅ | `teaching-notice` bar + header |

## 10. Testing protocol (PRD & DoD evaluation)
**Automated checks**
- [ ] HTML5 — W3C Markup Validator, 0 errors (all five pages)
- [ ] CSS3 — W3C CSS Validator, 0 errors
- [ ] Accessibility — WAVE, WCAG 2.2 AA, 0 errors
- [ ] Performance — Lighthouse (desktop + mobile), record loading time

**Manual checks**
- [ ] Responsive — 1440 px (desktop), 768 px (tablet), 375 px (mobile)
- [ ] Filters, lightbox, carousel, contact form and Leaflet map work
- [ ] Keyboard-only navigation and screen-reader pass
- [ ] All internal links resolve; no broken images

## 11. Submission checklist
- [ ] All authors on the first page (footer of `index.html`)
- [ ] "Student project, used for teaching only" in the header
- [ ] Valid HTML5/CSS3, WCAG 2.2 AA without errors, three responsive levels tested
- [ ] Speed check recorded, sources cited per ISO 690
- [ ] Replace `YOUR-USER` placeholders with the real GitHub username/repo
- [ ] Fill in remaining image credits in `images/CREDITS.md`
- [ ] ZIP under 50 MB for Moodle
