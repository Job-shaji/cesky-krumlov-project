# Český Krumlov – regional web presentation (version 3, editorial design)

> **Student project, used for teaching only.**
> Course: Internet Technologies – Client Side (Winter semester), Czech University of Life Sciences Prague (CZU).

## 1. Authors
| Name | Role |
|---|---|
SHAJI JOB
HEIDARI MEHDI
MD ABU SUFIAN
RUHA

## 2. Project idea
A modern, responsive website presenting **Český Krumlov** (South Bohemia, UNESCO site) to support local development: tourism, local products and services, and the cultural and natural uniqueness of the town.

## 3. Design and technologies
Warm editorial style: full-width photo slideshow, serif headings (Newsreader), clean text (Poppins), handwritten accents (Waterfall), calm colours with four switchable palettes (Cream, Rose, Sage, Midnight).
HTML5 + WAI-ARIA · CSS3 (Flex, Grid, variables) · vanilla JavaScript · Three.js (subtle ambient particles) · Leaflet/OpenStreetMap · GitHub Pages.
Fonts are self-hosted in `fonts/` (SIL Open Font Licence), so there are no external font requests. Latin and Latin-Extended subsets are mapped explicitly for consistent Czech glyphs and preloaded for first paint.
Motion is gentle: crossfading slideshow with zoom, fade-in text, "curtain" photo reveal, animated counters, sliding mobile menu. Entry transitions are tuned to finish sooner, and reduced-motion preferences are respected.
This design is inspired by the editorial travel-blog style of the reference site; all code, text and layout here are original.

## 4. Folder structure
```
cesky-krumlov/
├── index.html · attractions.html · products.html · visit.html · about.html
├── css/fonts.css · css/style.css     (17 numbered sections)
├── js/main.js                        (9 numbered blocks)
├── fonts/                            self-hosted .woff2 files
├── images/                           your photos + CREDITS.md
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

## 8. Submission checklist
- [ ] All authors on the first page (footer of `index.html`)
- [ ] "Student project, used for teaching only" in the header (under the logo)
- [ ] Valid HTML5/CSS3, WCAG 2.2 AA without errors, three responsive levels tested
- [ ] Speed check recorded, sources cited per ISO 690
- [ ] ZIP under 50 MB for Moodle

# cesky-krumlov-project