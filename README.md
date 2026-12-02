# Český Krumlov – regional web presentation

> **Student project, used for teaching only.**
> Course: Internet Technologies – Client Side (Winter semester), Czech University of Life Sciences Prague (CZU).

## 1. Authors
| Name | Role |
|SHAJI JOB | HEIDARI MEHDI | MD ABU SUFIAN| RUHA |


## 2. Project idea
A modern, responsive website presenting **Český Krumlov** (South Bohemia, UNESCO site) to support local and regional development: tourism, local products and services, and the cultural and natural uniqueness of the town.

## 3. Technologies
HTML5 (semantic tags, WAI-ARIA) · CSS3 (Flexbox and Grid, variables, animations) · vanilla JavaScript · Leaflet and OpenStreetMap (map) · GitHub Pages (hosting).

## 4. Folder structure
```
cesky-krumlov/
├── index.html          Home
├── attractions.html    Attractions (filter + gallery)
├── products.html       Local products and services
├── visit.html          Map, travel info, contact form
├── about.html          PRD and DoD
├── css/style.css       All styles (numbered sections)
├── js/main.js          All scripts (numbered blocks)
├── images/             Photos + CREDITS.md
├── tools/prepare-images.sh   Resize photos for the web
└── README.md
```

## 5. Run locally
Open `index.html` in a browser, or run `python3 -m http.server 8000` and visit http://localhost:8000.

## 6. Upload to GitHub (first time)
1. Install Git: https://git-scm.com/downloads
2. Create an account at https://github.com and click **New repository**. Name: `cesky-krumlov`, Public, **no** README/licence. Click **Create**.
3. Open a terminal in the project folder and run:
```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git init
git add .
git commit -m "Initial version of the website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/cesky-krumlov.git
git push -u origin main
```
(GitHub asks you to sign in; use a Personal Access Token as the password: Settings > Developer settings > Personal access tokens.)
4. On GitHub: **Settings > Pages > Build and deployment**: Source = *Deploy from a branch*, Branch = `main`, folder = `/ (root)`, **Save**.
5. After about 1–2 minutes the site is at `https://YOUR-USERNAME.github.io/cesky-krumlov/`.
6. In every HTML file replace `YOUR-USER` in the canonical link with your username.

## 7. Update the site later
```bash
git add .
git commit -m "Describe what you changed"
git push
```
Check the result after 1–2 minutes (hard refresh with Ctrl+F5).

## 8. Pictures
### 8.1 File names used by the site
| File | Used for |
|---|---|
| `hero.jpg` | Home page hero background (set in `css/style.css`) |
| `castle.jpg`, `old-town.jpg`, `river.jpg` | Home highlights, Attractions, Gallery |
| `theatre.jpg`, `schiele.jpg`, `brewery.jpg`, `sumava.jpg` | Attractions (first three also in Gallery) |
| `honey.jpg`, `glass.jpg`, `pottery.jpg`, `beer.jpg`, `wood.jpg` | Local products |

### 8.2 Replace an existing picture
1. Save your photo with the **same name** (e.g. `castle.jpg`) in `images/`, replacing the old one.
2. Commit and push (section 7).

### 8.3 Resize and compress photos (recommended for speed)
Install ImageMagick, put your originals (named as in the table) in a folder, then from the project root:
```bash
./tools/prepare-images.sh ~/Downloads/originals
```
Windows: use Git Bash, or resize with https://squoosh.app (800×533 px, JPG, quality 80).

### 8.4 Add a new picture and card
1. Save `images/new-name.jpg`.
2. Copy an existing card in `attractions.html` and change four things: `data-cat`, the `src`, the `alt` text, and the title/text:
```html
<article class="card reveal" data-cat="nature">
  <figure class="ph"><img src="images/new-name.jpg" alt="Describe the picture" loading="lazy" width="800" height="533"></figure>
  <div><span class="tag">nature</span><h3>Title</h3><p>Short description.</p></div>
</article>
```
3. To add it to the gallery, copy a `<button class="thumb" ...>` and change `data-src`, `data-alt` and the image.
4. Change the hero picture by replacing `images/hero.jpg`.
5. Always write the author, licence and source in `images/CREDITS.md` (ISO 690) and never use images without permission.

## 9. Checklist for submission
- [ ] All authors listed on the first page (footer of `index.html`)
- [ ] Header notice "student project, teaching only"
- [ ] Valid HTML5/CSS3 (https://validator.w3.org, https://jigsaw.w3.org/css-validator)
- [ ] WCAG 2.2 AA with no errors (WAVE or axe)
- [ ] Responsive at mobile, tablet and desktop widths
- [ ] Speed check result saved (PageSpeed Insights)
- [ ] Sources cited per ISO 690
- [ ] ZIP under 50 MB uploaded to Moodle
