# Český Krumlov — regional web presentation

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat&logo=three.js&logoColor=white)
![Motion](https://img.shields.io/badge/Motion_One-0af?style=flat&logo=motion&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=flat&logo=leaflet&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?style=flat&logo=bootstrap&logoColor=white)
![WCAG 2.2 AA](https://img.shields.io/badge/WCAG_2.2-AA-2ea44f)
![GitHub Pages](https://img.shields.io/badge/Hosting-GitHub_Pages-222222?style=flat&logo=githubpages&logoColor=white)

> **Student project, used for teaching only.**
> Course: Internet Technologies – Client Side (Winter semester), Czech University of Life Sciences Prague (CZU).

**Live demo:** https://YOUR-USER.github.io/cesky-krumlov/ · **Part 1:** `Krumlov_Part1_Project_Analysis_and_Wireframes.docx` · **Part 2:** `Krumlov_Part2_Realisation.docx`

## Table of contents

- [1. Authors](#1-authors)
- [2. Idea, purpose and mission](#2-idea-purpose-and-mission)
- [3. Target groups](#3-target-groups)
- [4. Site map](#4-site-map)
- [5. Navigation storyboard](#5-navigation-storyboard)
- [6. Use cases](#6-use-cases)
- [7. Pages](#7-pages)
- [8. Interactive features](#8-interactive-features)
- [9. Technology](#9-technology)
- [10. Requirements](#10-requirements)
- [11. Assignment requirements and DoD](#11-assignment-requirements-and-dod)
- [12. Folder structure](#12-folder-structure)
- [13. Run locally](#13-run-locally)
- [14. Testing](#14-testing)
- [15. Publish on GitHub Pages](#15-publish-on-github-pages)
- [16. Sources and image credits](#16-sources-and-image-credits)
- [17. Limitations and next steps](#17-limitations-and-next-steps)
- [18. Submission checklist](#18-submission-checklist)

## 1. Authors

| Name |
|---|
| SHAJI JOB |
| HEIDARI MEHDI |
| MD ABU SUFIAN |
| RUHA |

## 2. Idea, purpose and mission

- **Idea** — Český Krumlov is visited by many tourists, but most see only the castle and old town for a few hours. Local crafts, food and nature around the town are less known. This site shows the whole town in one calm, attractive place and links tourism with the local economy.
- **Purpose** — present the main attractions, showcase local products and services (honey, glass, pottery, beer, tours, accommodation), help visitors plan their trip, and give the town a modern, responsive and accessible web presence.
- **Mission** — make visitors stay longer and discover more of the town and its region, so tourism supports local businesses and people.

## 3. Target groups

| Group | Need |
|---|---|
| Tourists from Czechia and abroad | Inspiration, practical information, map |
| Day visitors from Prague and Austria | Quick overview of what to see in a few hours |
| Local producers and service providers | Presentation of their products and a way to be contacted |
| Students and teachers (course) | A clear example of a responsive, accessible client-side site |

## 4. Site map

The content cards were grouped by topic (card sorting) and each group became a page.

```mermaid
mindmap
  root((Český Krumlov))
    Home
      Slideshow
      About the project
      Counters
      Interest tiles
      Highlights
      Gallery
    Attractions
      Filter by interest
      Brewery carousel
      Lightbox gallery
    Local products
      Honey
      Glass
      Pottery
      Beer
      Services
    Plan your visit
      Map
      How to get there
      Contact form
    About
      Purpose
      PRD
      Definition of Done
```

## 5. Navigation storyboard

The three main paths a visitor takes through the site.

```mermaid
flowchart TD
    subgraph Path1["Path 1 · Explore"]
      direction LR
      P1a[Home] --> P1b[Attractions filter] --> P1c[Gallery lightbox] --> P1d[Plan visit map]
    end
    subgraph Path2["Path 2 · Buy local"]
      direction LR
      P2a[Home] --> P2b[Local products] --> P2c[Contact a producer]
    end
    subgraph Path3["Path 3 · Plan a trip"]
      direction LR
      P3a[Home] --> P3b[Plan your visit] --> P3c[Contact form]
    end
```

## 6. Use cases

The site has one main actor — the visitor (no login this semester).

```mermaid
flowchart TD
    Visitor([Visitor]) --> U1([Browse the home slideshow])
    Visitor --> U2([Filter attractions])
    Visitor --> U3([Open photos in the lightbox])
    Visitor --> U4([Browse local products])
    Visitor --> U5([Explore the map])
    Visitor --> U6([Send a contact message])
    Visitor --> U7([Switch colour palette])
```

## 7. Pages

| Page | File | Content |
|---|---|---|
| Home | `index.html` | Photo slideshow, about the project, counters, interest tiles, highlights, gallery |
| Attractions | `attractions.html` | Nine attractions, filter by interest, multi-photo brewery carousel, lightbox gallery |
| Local products | `products.html` | Honey, glass, pottery, beer, and services |
| Plan your visit | `visit.html` | Interactive map, how to get there, contact form (prototype) |
| About | `about.html` | Purpose, PRD summary, Definition of Done, next semester |

## 8. Interactive features

- **Colour palettes** — Cream, Rose, Sage, Midnight; the choice is remembered in `localStorage`.
- **Header** — transparent over the hero, solid after scrolling; sliding mobile menu.
- **Hero slideshow** — crossfade with controls.
- **Card stack** — "Explore by interest" is a swipeable circular fan (drag, flick, keyboard, infinite loop).
- **Attraction filter** — deep-linkable from the home page (`attractions.html#nature`).
- **Lightbox gallery** — opens any photo large.
- **Brewery carousel** — multi-photo card that auto-advances with a Ken Burns zoom.
- **Scroll motion** — progress bar, parallax, staggered entrances, hover lifts and magnetic buttons.
- **Ambient particles** — gentle snow/specks/aurora via Three.js (WebGL).
- **Interactive map** — Leaflet + OpenStreetMap markers.
- **Contact form** — validated, asynchronous submit handler (prototype, nothing is sent yet).
- **Image fallback** — a neutral gradient and file name appear if a picture is missing.

## 9. Technology

| Layer | Technology |
|---|---|
| Markup | HTML5 + WAI-ARIA |
| Styling | CSS3 (variables, Flexbox, Grid), Bootstrap 5 |
| Behaviour | Vanilla JavaScript (ES modules) |
| Motion | Motion One (CDN) |
| 3D / ambient | Three.js (CDN) |
| Map | Leaflet + OpenStreetMap |
| Fonts | Newsreader, Poppins, Waterfall (self-hosted `.woff2`) |
| Hosting | GitHub Pages |

## 10. Requirements

<details>
<summary>Functional requirements</summary>

- Five pages: Home, Attractions, Local products, Plan your visit, About.
- Full-width photo slideshow on the home page.
- Attractions filterable by interest (history, culture, nature, food).
- Photo gallery that opens photos large (lightbox).
- Interactive map with markers (Leaflet + OpenStreetMap).
- Contact form (prototype in this semester).
- Four switchable colour palettes, remembered in the browser.
- Authors on the first page and a "student project, teaching only" notice.

</details>

**Non-functional requirements**

| Area | Requirement |
|---|---|
| Responsive design | Mobile, tablet and desktop layouts |
| Accessibility | WCAG 2.1 A minimum (project aims at 2.2 AA), keyboard, alt text, labels |
| Standards | Valid HTML5 and CSS3; Flexbox and Grid |
| Speed | Optimised images, self-hosted fonts, no unnecessary libraries |
| SEO | Titles, descriptions, headings, `robots.txt`, `sitemap.xml` |
| Sources | Image sources and licences cited (ISO 690) |
| Next semester | Prepared for a Node.js backend, AJAX and third-party APIs |

## 11. Assignment requirements and DoD

Results recorded in [`docs/validation-results.md`](docs/validation-results.md).
Status: `x` = done · ` ` = still pending.

**Assignment requirements**

- [x] Valid HTML5 (semantic elements, one `h1` per page, `lang`, title/description) — W3C Markup Validator, **0 errors / 0 warnings**
- [x] Valid CSS3 (two stylesheets, CSS variables) — W3C CSS Validator, **0 errors**
- [x] Responsive design at 1440 px, 768 px and 375 px
- [x] Flexbox (8 uses) and Grid (10 uses)
- [x] WCAG 2.2 AA in code — Lighthouse (axe-core) **100** on most pages; WAVE manual run still to log
- [x] Speed preparations (images resized ~32 MB → ~4 MB, fonts self-hosted/preloaded, lazy images) — Lighthouse recorded
- [x] Technical SEO (unique titles/descriptions, canonical, Open Graph, `robots.txt`, `sitemap.xml`) — Lighthouse SEO **100**
- [x] Backend / AJAX / API preparation (async contact form, planned endpoints)
- [x] Authors on the first page
- [x] "Student project, used for teaching only" banner on every page
- [ ] Sources cited per ISO 690 (only `eggenberg.jpg` credited so far)

**Definition of Done**

- [x] Mobile, tablet and desktop layouts tested — screenshots in Part 2, section 2.4
- [x] Main PRD goals met (present the town, showcase local products, responsive, accessible)
- [x] No accessibility errors in automated checks — Lighthouse (axe) 100/97 (see results); WAVE run still to log
- [x] Page speed checked and recorded — Lighthouse table in `docs/validation-results.md`
- [x] Validators run and recorded — W3C HTML + CSS, 0 errors
- [ ] Remaining image credits added to `images/CREDITS.md`

## 12. Folder structure

```
cesky-krumlov/
├── index.html · attractions.html · products.html · visit.html · about.html
├── css/fonts.css · css/style.css          (design system + responsive + motion)
├── js/main.js                             (interactions, carousel, filter, lightbox, map)
├── js/motion-fx.js                        (scroll motion + card stack)
├── js/three-fx.js                         (ambient WebGL layer)
├── fonts/                                 self-hosted .woff2 files
├── images/                                photos + CREDITS.md
├── docs/validation-results.md             (validator, WAVE + Lighthouse results)
├── favicon.svg
├── robots.txt · sitemap.xml               (technical SEO)
├── Krumlov_Part1_Project_Analysis_and_Wireframes.docx
├── Krumlov_Part2_Realisation.docx
├── tools/prepare-images.sh
├── tools/validate-html.mjs · validate-css.mjs
└── README.md
```

## 13. Run locally

The site is static, but the CDN libraries (Bootstrap, Three.js, Motion, Leaflet) need an internet connection.

```bash
# Python
python3 -m http.server 8000
# …then open http://localhost:8000
```

or just open `index.html` directly in a browser.

## 14. Testing

Full results: [`docs/validation-results.md`](docs/validation-results.md).

**Automated checks**

- [x] HTML5 — W3C Markup Validator, **0 errors, 0 warnings** (all five pages)
- [x] CSS3 — W3C CSS Validator, **0 errors** (`style.css`, `fonts.css`)
- [x] Accessibility — Lighthouse (axe-core): **100** on most pages, 97 on attractions/visit (Leaflet marker size)
- [ ] Accessibility — WAVE: manual browser run still to log (steps + table in the results doc)
- [x] Performance — Lighthouse desktop + mobile recorded for all five pages

**Manual checks**

- [ ] Responsive — 1440 px (desktop), 768 px (tablet), 375 px (mobile)
- [ ] Slideshow, card stack, filter, lightbox, carousel, contact form and map all work
- [ ] Keyboard-only navigation and screen-reader pass
- [ ] All internal links resolve; no broken images

## 15. Publish on GitHub Pages

First time:

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git init && git add . && git commit -m "Initial version" && git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/cesky-krumlov.git
git push -u origin main
```

Then **Settings → Pages** → Deploy from a branch, `main`, `/ (root)`.
Site: `https://YOUR-USERNAME.github.io/cesky-krumlov/`.

Later: `git add . && git commit -m "What changed" && git push`.

Replace `YOUR-USER` in the canonical links of the five HTML files (and in `sitemap.xml`).

## 16. Sources and image credits

- Image sources and licences are listed in [`images/CREDITS.md`](images/CREDITS.md) (ISO 690).
  `eggenberg.jpg` is credited (CC BY-SA 4.0); the remaining photos still need their author,
  licence and source URL filled in (see the "How to complete" note in that file).
- Fonts are self-hosted in `fonts/` (SIL Open Font Licence) — no external font requests.
- This design is inspired by the editorial travel-blog style of a reference site; all code, text and layout here are original.

## 17. Limitations and next steps

- The contact form is a prototype: it validates input but sends nothing (no server yet).
- Content is written in the HTML files; next semester it can come from a Node.js backend through an API.
- The map, Three.js effects, Motion and Bootstrap are loaded from CDNs and need internet; the site still works without them.
- Marker positions are approximate.
- Third-party APIs (weather, maps) are planned for next semester.
- Validator and Lighthouse results are recorded in `docs/validation-results.md`. WAVE (manual browser run) and the remaining image credits still need to be filled in before submission.

## 18. Submission checklist

- [x] All authors on the first page (footer of `index.html`)
- [x] "Student project, used for teaching only" in the header
- [x] Valid HTML5/CSS3 (0 errors) — see `docs/validation-results.md`
- [ ] WAVE run logged (manual), WCAG 2.2 AA without errors
- [x] Speed check recorded (Lighthouse table)
- [ ] Sources cited per ISO 690 (image credits pending)
- [ ] Replace `YOUR-USER` placeholders with the real GitHub username/repo
- [ ] Fill in remaining image credits in `images/CREDITS.md`
- [ ] ZIP under 50 MB for Moodle
